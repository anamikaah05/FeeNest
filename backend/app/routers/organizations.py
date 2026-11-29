"""
Organizations router — Platform Admin only.
Handles full CRUD for organisations and embedded creation of an org admin user.
"""
from __future__ import annotations

import uuid

from fastapi import APIRouter, HTTPException, Query, Request, status
from sqlalchemy import func, select

from app.dependencies import DBDep, PlatformAdminDep
from app.models.organization import Organization
from app.models.user import User, UserRole
from app.schemas.organization import (
    OrganizationAdminPasswordReset,
    OrganizationCreate,
    OrganizationListOut,
    OrganizationOut,
    OrganizationStatusUpdate,
    OrganizationUpdate,
)
from app.utils.audit import write_audit_log
from app.utils.security import hash_password

router = APIRouter(prefix="/organizations", tags=["Organizations"])


# ---------------------------------------------------------------------------
# GET /organizations
# ---------------------------------------------------------------------------

@router.get("", response_model=OrganizationListOut, status_code=status.HTTP_200_OK)
async def list_organizations(
    db: DBDep,
    _admin: PlatformAdminDep,
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    search: str | None = Query(None),
    status_filter: str | None = Query(None, alias="status"),
) -> OrganizationListOut:
    """List all organisations with optional search and status filter."""
    query = select(Organization)

    if search:
        query = query.where(
            Organization.name.ilike(f"%{search}%")
            | Organization.email.ilike(f"%{search}%")
        )
    if status_filter:
        query = query.where(Organization.status == status_filter)

    # Total count
    count_result = await db.execute(
        select(func.count()).select_from(query.subquery())
    )
    total: int = count_result.scalar_one()

    # Paginated rows
    result = await db.execute(
        query.order_by(Organization.created_at.desc())
        .offset((page - 1) * size)
        .limit(size)
    )
    orgs = result.scalars().all()

    return OrganizationListOut(
        items=[OrganizationOut.model_validate(o) for o in orgs],
        total=total,
        page=page,
        size=size,
    )


# ---------------------------------------------------------------------------
# POST /organizations
# ---------------------------------------------------------------------------

@router.post("", response_model=OrganizationOut, status_code=status.HTTP_201_CREATED)
async def create_organization(
    body: OrganizationCreate,
    request: Request,
    db: DBDep,
    admin: PlatformAdminDep,
) -> OrganizationOut:
    """
    Create a new organisation AND its first org-admin user in one transaction.
    """
    # Guard: email uniqueness for org
    existing_org = await db.execute(
        select(Organization).where(Organization.email == body.email)
    )
    if existing_org.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An organisation with this email already exists",
        )

    # Guard: email uniqueness for admin user
    existing_user = await db.execute(
        select(User).where(User.email == body.admin_email)
    )
    if existing_user.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A user with the admin email already exists",
        )

    # Create org
    org = Organization(
        id=uuid.uuid4(),
        name=body.name,
        type=body.type,
        email=body.email,
        phone=body.phone,
        address=body.address,
        logo_url=body.logo_url,
        status="pending",
    )
    db.add(org)
    await db.flush()  # get org.id before creating user

    # Create org admin user
    org_admin = User(
        id=uuid.uuid4(),
        organization_id=org.id,
        email=body.admin_email,
        password_hash=hash_password(body.admin_password),
        full_name=body.admin_full_name,
        role=UserRole.ORG_ADMIN,
        is_active=True,
    )
    db.add(org_admin)

    await write_audit_log(
        db,
        action="CREATE_ORGANIZATION",
        entity_type="organization",
        user_id=admin.id,
        entity_id=str(org.id),
        new_value={"name": org.name, "email": org.email, "type": org.type},
        ip_address=request.client.host if request.client else None,
    )

    await db.commit()
    await db.refresh(org)
    return OrganizationOut.model_validate(org)


# ---------------------------------------------------------------------------
# GET /organizations/{id}
# ---------------------------------------------------------------------------

@router.get(
    "/{org_id}", response_model=OrganizationOut, status_code=status.HTTP_200_OK
)
async def get_organization(
    org_id: uuid.UUID,
    db: DBDep,
    _admin: PlatformAdminDep,
) -> OrganizationOut:
    """Fetch a single organisation by id."""
    result = await db.execute(
        select(Organization).where(Organization.id == org_id)
    )
    org = result.scalar_one_or_none()
    if org is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Organisation not found"
        )
    admin_result = await db.execute(
        select(User.email)
        .where(User.organization_id == org_id, User.role == UserRole.ORG_ADMIN)
        .limit(1)
    )
    out = OrganizationOut.model_validate(org)
    out.admin_email = admin_result.scalar_one_or_none()
    return out


@router.post(
    "/{org_id}/reset-admin-password",
    status_code=status.HTTP_200_OK,
)
async def reset_organization_admin_password(
    org_id: uuid.UUID,
    body: OrganizationAdminPasswordReset,
    request: Request,
    db: DBDep,
    admin: PlatformAdminDep,
) -> dict[str, str]:
    """Reset the password for an organisation's admin user."""
    admin_result = await db.execute(
        select(User)
        .where(User.organization_id == org_id, User.role == UserRole.ORG_ADMIN)
        .limit(1)
    )
    org_admin = admin_result.scalar_one_or_none()
    if org_admin is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Organization admin user not found",
        )

    org_admin.password_hash = hash_password(body.new_password)
    await write_audit_log(
        db,
        user_id=admin.id,
        organization_id=org_id,
        action="reset_org_admin_password",
        entity_type="user",
        entity_id=str(org_admin.id),
        new_value={"email": org_admin.email},
        ip_address=request.client.host if request.client else None,
    )
    await db.commit()
    return {"detail": "Organization admin password reset successfully"}


# ---------------------------------------------------------------------------
# PUT /organizations/{id}
# ---------------------------------------------------------------------------

@router.put(
    "/{org_id}", response_model=OrganizationOut, status_code=status.HTTP_200_OK
)
async def update_organization(
    org_id: uuid.UUID,
    body: OrganizationUpdate,
    request: Request,
    db: DBDep,
    admin: PlatformAdminDep,
) -> OrganizationOut:
    """Update an organisation's profile fields."""
    result = await db.execute(
        select(Organization).where(Organization.id == org_id)
    )
    org = result.scalar_one_or_none()
    if org is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Organisation not found"
        )

    old_data = {
        "name": org.name,
        "type": org.type,
        "email": org.email,
        "phone": org.phone,
        "address": org.address,
        "logo_url": org.logo_url,
    }

    update_data = body.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(org, field, value)

    await write_audit_log(
        db,
        action="UPDATE_ORGANIZATION",
        entity_type="organization",
        user_id=admin.id,
        entity_id=str(org.id),
        old_value=old_data,
        new_value=update_data,
        ip_address=request.client.host if request.client else None,
    )

    await db.commit()
    await db.refresh(org)
    return OrganizationOut.model_validate(org)


# ---------------------------------------------------------------------------
# PATCH /organizations/{id}/status
# ---------------------------------------------------------------------------

@router.patch(
    "/{org_id}/status",
    response_model=OrganizationOut,
    status_code=status.HTTP_200_OK,
)
async def update_organization_status(
    org_id: uuid.UUID,
    body: OrganizationStatusUpdate,
    request: Request,
    db: DBDep,
    admin: PlatformAdminDep,
) -> OrganizationOut:
    """Activate or suspend an organisation."""
    result = await db.execute(
        select(Organization).where(Organization.id == org_id)
    )
    org = result.scalar_one_or_none()
    if org is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Organisation not found"
        )

    old_status = org.status
    org.status = body.status

    await write_audit_log(
        db,
        action="UPDATE_ORGANIZATION_STATUS",
        entity_type="organization",
        user_id=admin.id,
        entity_id=str(org.id),
        old_value={"status": old_status},
        new_value={"status": body.status},
        ip_address=request.client.host if request.client else None,
    )

    await db.commit()
    await db.refresh(org)
    return OrganizationOut.model_validate(org)
