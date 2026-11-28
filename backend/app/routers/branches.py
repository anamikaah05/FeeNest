"""
Branches router — Org Admin only.
All queries are automatically scoped to the authenticated user's organisation.
"""
from __future__ import annotations

import uuid

from fastapi import APIRouter, HTTPException, Request, status
from sqlalchemy import func, select

from app.dependencies import DBDep, OrgAdminDep, OrgIdDep
from app.models.organization import Branch
from app.schemas.organization import (
    BranchCreate,
    BranchListOut,
    BranchOut,
    BranchStatusUpdate,
    BranchUpdate,
)
from app.utils.audit import write_audit_log

router = APIRouter(prefix="/branches", tags=["Branches"])


# ---------------------------------------------------------------------------
# GET /branches
# ---------------------------------------------------------------------------

@router.get("", response_model=BranchListOut, status_code=status.HTTP_200_OK)
async def list_branches(
    db: DBDep,
    _admin: OrgAdminDep,
    org_id: OrgIdDep,
) -> BranchListOut:
    """List all branches belonging to the caller's organisation."""
    result = await db.execute(
        select(Branch)
        .where(Branch.organization_id == org_id)
        .order_by(Branch.name)
    )
    branches = result.scalars().all()

    count_result = await db.execute(
        select(func.count()).select_from(
            select(Branch).where(Branch.organization_id == org_id).subquery()
        )
    )
    total: int = count_result.scalar_one()

    return BranchListOut(
        items=[BranchOut.model_validate(b) for b in branches],
        total=total,
    )


# ---------------------------------------------------------------------------
# POST /branches
# ---------------------------------------------------------------------------

@router.post("", response_model=BranchOut, status_code=status.HTTP_201_CREATED)
async def create_branch(
    body: BranchCreate,
    request: Request,
    db: DBDep,
    admin: OrgAdminDep,
    org_id: OrgIdDep,
) -> BranchOut:
    """Create a branch under the caller's organisation."""
    branch = Branch(
        id=uuid.uuid4(),
        organization_id=org_id,
        name=body.name,
        address=body.address,
        is_active=True,
    )
    db.add(branch)

    await write_audit_log(
        db,
        action="CREATE_BRANCH",
        entity_type="branch",
        user_id=admin.id,
        organization_id=org_id,
        entity_id=str(branch.id),
        new_value={"name": branch.name, "address": branch.address},
        ip_address=request.client.host if request.client else None,
    )

    await db.commit()
    await db.refresh(branch)
    return BranchOut.model_validate(branch)


# ---------------------------------------------------------------------------
# GET /branches/{id}
# ---------------------------------------------------------------------------

@router.get("/{branch_id}", response_model=BranchOut, status_code=status.HTTP_200_OK)
async def get_branch(
    branch_id: uuid.UUID,
    db: DBDep,
    _admin: OrgAdminDep,
    org_id: OrgIdDep,
) -> BranchOut:
    """Fetch a single branch — enforces org scoping."""
    result = await db.execute(
        select(Branch).where(
            Branch.id == branch_id, Branch.organization_id == org_id
        )
    )
    branch = result.scalar_one_or_none()
    if branch is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Branch not found"
        )
    return BranchOut.model_validate(branch)


# ---------------------------------------------------------------------------
# PUT /branches/{id}
# ---------------------------------------------------------------------------

@router.put("/{branch_id}", response_model=BranchOut, status_code=status.HTTP_200_OK)
async def update_branch(
    branch_id: uuid.UUID,
    body: BranchUpdate,
    request: Request,
    db: DBDep,
    admin: OrgAdminDep,
    org_id: OrgIdDep,
) -> BranchOut:
    """Update a branch's name or address."""
    result = await db.execute(
        select(Branch).where(
            Branch.id == branch_id, Branch.organization_id == org_id
        )
    )
    branch = result.scalar_one_or_none()
    if branch is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Branch not found"
        )

    old_data = {"name": branch.name, "address": branch.address}
    update_data = body.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(branch, field, value)

    await write_audit_log(
        db,
        action="UPDATE_BRANCH",
        entity_type="branch",
        user_id=admin.id,
        organization_id=org_id,
        entity_id=str(branch.id),
        old_value=old_data,
        new_value=update_data,
        ip_address=request.client.host if request.client else None,
    )

    await db.commit()
    await db.refresh(branch)
    return BranchOut.model_validate(branch)


# ---------------------------------------------------------------------------
# PATCH /branches/{id}/status
# ---------------------------------------------------------------------------

@router.patch(
    "/{branch_id}/status", response_model=BranchOut, status_code=status.HTTP_200_OK
)
async def update_branch_status(
    branch_id: uuid.UUID,
    body: BranchStatusUpdate,
    request: Request,
    db: DBDep,
    admin: OrgAdminDep,
    org_id: OrgIdDep,
) -> BranchOut:
    """Activate or deactivate a branch."""
    result = await db.execute(
        select(Branch).where(
            Branch.id == branch_id, Branch.organization_id == org_id
        )
    )
    branch = result.scalar_one_or_none()
    if branch is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Branch not found"
        )

    old_status = branch.is_active
    branch.is_active = body.is_active

    await write_audit_log(
        db,
        action="UPDATE_BRANCH_STATUS",
        entity_type="branch",
        user_id=admin.id,
        organization_id=org_id,
        entity_id=str(branch.id),
        old_value={"is_active": old_status},
        new_value={"is_active": body.is_active},
        ip_address=request.client.host if request.client else None,
    )

    await db.commit()
    await db.refresh(branch)
    return BranchOut.model_validate(branch)
