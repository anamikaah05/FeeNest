"""
Users router — Org Admin only.
Manages staff / finance users within the caller's organisation.
"""
from __future__ import annotations

import uuid

from fastapi import APIRouter, HTTPException, Query, Request, status
from sqlalchemy import func, select

from app.dependencies import DBDep, OrgAdminDep, OrgIdDep
from app.models.user import User, UserRole
from app.schemas.user import (
    PasswordReset,
    UserCreate,
    UserListOut,
    UserOut,
    UserStatusUpdate,
    UserUpdate,
)
from app.utils.audit import write_audit_log
from app.utils.security import hash_password

router = APIRouter(prefix="/users", tags=["Users"])

# Roles that an org admin can manage (cannot create platform admins)
_MANAGEABLE_ROLES = {
    UserRole.ORG_ADMIN,
    UserRole.FINANCE_STAFF,
    UserRole.STAFF,
    UserRole.MEMBER,
}


# ---------------------------------------------------------------------------
# GET /users
# ---------------------------------------------------------------------------

@router.get("", response_model=UserListOut, status_code=status.HTTP_200_OK)
async def list_users(
    db: DBDep,
    _admin: OrgAdminDep,
    org_id: OrgIdDep,
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    search: str | None = Query(None),
    role: str | None = Query(None),
) -> UserListOut:
    """List users within the caller's organisation."""
    base_query = select(User).where(User.organization_id == org_id)

    if search:
        base_query = base_query.where(
            User.full_name.ilike(f"%{search}%") | User.email.ilike(f"%{search}%")
        )
    if role:
        base_query = base_query.where(User.role == role)

    count_result = await db.execute(
        select(func.count()).select_from(base_query.subquery())
    )
    total: int = count_result.scalar_one()

    result = await db.execute(
        base_query.order_by(User.full_name)
        .offset((page - 1) * size)
        .limit(size)
    )
    users = result.scalars().all()

    return UserListOut(
        items=[UserOut.model_validate(u) for u in users],
        total=total,
        page=page,
        size=size,
    )


# ---------------------------------------------------------------------------
# POST /users
# ---------------------------------------------------------------------------

@router.post("", response_model=UserOut, status_code=status.HTTP_201_CREATED)
async def create_user(
    body: UserCreate,
    request: Request,
    db: DBDep,
    admin: OrgAdminDep,
    org_id: OrgIdDep,
) -> UserOut:
    """Create a staff / finance user within the caller's organisation."""
    # Guard: email uniqueness
    existing = await db.execute(select(User).where(User.email == body.email))
    if existing.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A user with this email already exists",
        )

    user = User(
        id=uuid.uuid4(),
        organization_id=org_id,
        email=body.email,
        password_hash=hash_password(body.password),
        full_name=body.full_name,
        role=UserRole(body.role),
        is_active=True,
    )
    db.add(user)

    await write_audit_log(
        db,
        action="CREATE_USER",
        entity_type="user",
        user_id=admin.id,
        organization_id=org_id,
        entity_id=str(user.id),
        new_value={"email": user.email, "role": user.role, "full_name": user.full_name},
        ip_address=request.client.host if request.client else None,
    )

    await db.commit()
    await db.refresh(user)
    return UserOut.model_validate(user)


# ---------------------------------------------------------------------------
# GET /users/{id}
# ---------------------------------------------------------------------------

@router.get("/{user_id}", response_model=UserOut, status_code=status.HTTP_200_OK)
async def get_user(
    user_id: uuid.UUID,
    db: DBDep,
    _admin: OrgAdminDep,
    org_id: OrgIdDep,
) -> UserOut:
    """Fetch a single user, enforcing org scoping."""
    result = await db.execute(
        select(User).where(User.id == user_id, User.organization_id == org_id)
    )
    user = result.scalar_one_or_none()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="User not found"
        )
    return UserOut.model_validate(user)


# ---------------------------------------------------------------------------
# PUT /users/{id}
# ---------------------------------------------------------------------------

@router.put("/{user_id}", response_model=UserOut, status_code=status.HTTP_200_OK)
async def update_user(
    user_id: uuid.UUID,
    body: UserUpdate,
    request: Request,
    db: DBDep,
    admin: OrgAdminDep,
    org_id: OrgIdDep,
) -> UserOut:
    """Update user profile fields."""
    result = await db.execute(
        select(User).where(User.id == user_id, User.organization_id == org_id)
    )
    user = result.scalar_one_or_none()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="User not found"
        )

    old_data = {"email": user.email, "full_name": user.full_name, "role": user.role}
    update_data = body.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        if field == "role":
            setattr(user, field, UserRole(value))
        else:
            setattr(user, field, value)

    await write_audit_log(
        db,
        action="UPDATE_USER",
        entity_type="user",
        user_id=admin.id,
        organization_id=org_id,
        entity_id=str(user.id),
        old_value=old_data,
        new_value=update_data,
        ip_address=request.client.host if request.client else None,
    )

    await db.commit()
    await db.refresh(user)
    return UserOut.model_validate(user)


# ---------------------------------------------------------------------------
# PATCH /users/{id}/status
# ---------------------------------------------------------------------------

@router.patch(
    "/{user_id}/status", response_model=UserOut, status_code=status.HTTP_200_OK
)
async def update_user_status(
    user_id: uuid.UUID,
    body: UserStatusUpdate,
    request: Request,
    db: DBDep,
    admin: OrgAdminDep,
    org_id: OrgIdDep,
) -> UserOut:
    """Activate or deactivate a user account."""
    result = await db.execute(
        select(User).where(User.id == user_id, User.organization_id == org_id)
    )
    user = result.scalar_one_or_none()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="User not found"
        )

    old_active = user.is_active
    user.is_active = body.is_active

    await write_audit_log(
        db,
        action="UPDATE_USER_STATUS",
        entity_type="user",
        user_id=admin.id,
        organization_id=org_id,
        entity_id=str(user.id),
        old_value={"is_active": old_active},
        new_value={"is_active": body.is_active},
        ip_address=request.client.host if request.client else None,
    )

    await db.commit()
    await db.refresh(user)
    return UserOut.model_validate(user)


# ---------------------------------------------------------------------------
# POST /users/{id}/reset-password
# ---------------------------------------------------------------------------

@router.post(
    "/{user_id}/reset-password",
    response_model=UserOut,
    status_code=status.HTTP_200_OK,
)
async def reset_user_password(
    user_id: uuid.UUID,
    body: PasswordReset,
    request: Request,
    db: DBDep,
    admin: OrgAdminDep,
    org_id: OrgIdDep,
) -> UserOut:
    """Force-reset a user's password."""
    result = await db.execute(
        select(User).where(User.id == user_id, User.organization_id == org_id)
    )
    user = result.scalar_one_or_none()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="User not found"
        )

    user.password_hash = hash_password(body.new_password)

    await write_audit_log(
        db,
        action="RESET_USER_PASSWORD",
        entity_type="user",
        user_id=admin.id,
        organization_id=org_id,
        entity_id=str(user.id),
        description="Password was reset by an administrator",
        ip_address=request.client.host if request.client else None,
    )

    await db.commit()
    await db.refresh(user)
    return UserOut.model_validate(user)
