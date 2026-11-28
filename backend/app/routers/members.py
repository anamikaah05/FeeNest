"""
Members router — Org Admin + Staff can read; Org Admin can write.
Every query is scoped to the authenticated user's organisation_id.
"""
from __future__ import annotations

import uuid

from fastapi import APIRouter, HTTPException, Query, Request, status
from sqlalchemy import func, select

from app.dependencies import DBDep, OrgAdminDep, OrgIdDep, StaffOrAboveDep
from app.models.group import GroupMember
from app.models.member import Member
from app.schemas.group import GroupMemberOut, GroupMembersListOut
from app.schemas.member import (
    MemberCreate,
    MemberListOut,
    MemberOut,
    MemberStatusUpdate,
    MemberUpdate,
)
from app.utils.audit import write_audit_log

router = APIRouter(prefix="/members", tags=["Members"])


# ---------------------------------------------------------------------------
# GET /members
# ---------------------------------------------------------------------------

@router.get("", response_model=MemberListOut, status_code=status.HTTP_200_OK)
async def list_members(
    db: DBDep,
    _staff: StaffOrAboveDep,
    org_id: OrgIdDep,
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    search: str | None = Query(None),
    branch_id: uuid.UUID | None = Query(None),
    group_id: uuid.UUID | None = Query(None),
    is_active: bool | None = Query(None),
) -> MemberListOut:
    """
    List members in the caller's org.
    Supports filtering by branch, group membership, and active status.
    """
    base_query = select(Member).where(Member.organization_id == org_id)

    if search:
        base_query = base_query.where(
            Member.full_name.ilike(f"%{search}%")
            | Member.email.ilike(f"%{search}%")
            | Member.roll_number.ilike(f"%{search}%")
        )
    if branch_id is not None:
        base_query = base_query.where(Member.branch_id == branch_id)
    if group_id is not None:
        base_query = base_query.join(
            GroupMember,
            (GroupMember.member_id == Member.id) & (GroupMember.group_id == group_id),
        )
    if is_active is not None:
        base_query = base_query.where(Member.is_active == is_active)

    count_result = await db.execute(
        select(func.count()).select_from(base_query.subquery())
    )
    total: int = count_result.scalar_one()

    result = await db.execute(
        base_query.order_by(Member.full_name)
        .offset((page - 1) * size)
        .limit(size)
    )
    members = result.scalars().all()

    return MemberListOut(
        items=[MemberOut.model_validate(m) for m in members],
        total=total,
        page=page,
        size=size,
    )


# ---------------------------------------------------------------------------
# POST /members
# ---------------------------------------------------------------------------

@router.post("", response_model=MemberOut, status_code=status.HTTP_201_CREATED)
async def create_member(
    body: MemberCreate,
    request: Request,
    db: DBDep,
    admin: OrgAdminDep,
    org_id: OrgIdDep,
) -> MemberOut:
    """Create a member within the caller's organisation."""
    member = Member(
        id=uuid.uuid4(),
        organization_id=org_id,
        branch_id=body.branch_id,
        full_name=body.full_name,
        email=body.email,
        phone=body.phone,
        roll_number=body.roll_number,
        date_of_birth=body.date_of_birth,
        address=body.address,
        is_active=True,
    )
    db.add(member)

    await write_audit_log(
        db,
        action="CREATE_MEMBER",
        entity_type="member",
        user_id=admin.id,
        organization_id=org_id,
        entity_id=str(member.id),
        new_value={"full_name": member.full_name, "email": member.email},
        ip_address=request.client.host if request.client else None,
    )

    await db.commit()
    await db.refresh(member)
    return MemberOut.model_validate(member)


# ---------------------------------------------------------------------------
# GET /members/{id}
# ---------------------------------------------------------------------------

@router.get("/{member_id}", response_model=MemberOut, status_code=status.HTTP_200_OK)
async def get_member(
    member_id: uuid.UUID,
    db: DBDep,
    _staff: StaffOrAboveDep,
    org_id: OrgIdDep,
) -> MemberOut:
    """Fetch a single member — enforces org scoping."""
    result = await db.execute(
        select(Member).where(
            Member.id == member_id, Member.organization_id == org_id
        )
    )
    member = result.scalar_one_or_none()
    if member is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Member not found"
        )
    return MemberOut.model_validate(member)


# ---------------------------------------------------------------------------
# PUT /members/{id}
# ---------------------------------------------------------------------------

@router.put("/{member_id}", response_model=MemberOut, status_code=status.HTTP_200_OK)
async def update_member(
    member_id: uuid.UUID,
    body: MemberUpdate,
    request: Request,
    db: DBDep,
    admin: OrgAdminDep,
    org_id: OrgIdDep,
) -> MemberOut:
    """Update a member's details."""
    result = await db.execute(
        select(Member).where(
            Member.id == member_id, Member.organization_id == org_id
        )
    )
    member = result.scalar_one_or_none()
    if member is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Member not found"
        )

    old_data = {
        "full_name": member.full_name,
        "email": member.email,
        "phone": member.phone,
        "roll_number": member.roll_number,
        "address": member.address,
    }
    update_data = body.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(member, field, value)

    await write_audit_log(
        db,
        action="UPDATE_MEMBER",
        entity_type="member",
        user_id=admin.id,
        organization_id=org_id,
        entity_id=str(member.id),
        old_value=old_data,
        new_value=update_data,
        ip_address=request.client.host if request.client else None,
    )

    await db.commit()
    await db.refresh(member)
    return MemberOut.model_validate(member)


# ---------------------------------------------------------------------------
# PATCH /members/{id}/status
# ---------------------------------------------------------------------------

@router.patch(
    "/{member_id}/status", response_model=MemberOut, status_code=status.HTTP_200_OK
)
async def update_member_status(
    member_id: uuid.UUID,
    body: MemberStatusUpdate,
    request: Request,
    db: DBDep,
    admin: OrgAdminDep,
    org_id: OrgIdDep,
) -> MemberOut:
    """Activate or deactivate a member."""
    result = await db.execute(
        select(Member).where(
            Member.id == member_id, Member.organization_id == org_id
        )
    )
    member = result.scalar_one_or_none()
    if member is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Member not found"
        )

    old_active = member.is_active
    member.is_active = body.is_active

    await write_audit_log(
        db,
        action="UPDATE_MEMBER_STATUS",
        entity_type="member",
        user_id=admin.id,
        organization_id=org_id,
        entity_id=str(member.id),
        old_value={"is_active": old_active},
        new_value={"is_active": body.is_active},
        ip_address=request.client.host if request.client else None,
    )

    await db.commit()
    await db.refresh(member)
    return MemberOut.model_validate(member)


# ---------------------------------------------------------------------------
# GET /members/{id}/groups
# ---------------------------------------------------------------------------

@router.get(
    "/{member_id}/groups",
    response_model=GroupMembersListOut,
    status_code=status.HTTP_200_OK,
)
async def get_member_groups(
    member_id: uuid.UUID,
    db: DBDep,
    _staff: StaffOrAboveDep,
    org_id: OrgIdDep,
) -> GroupMembersListOut:
    """Return all groups that a given member belongs to."""
    # First verify the member belongs to this org
    member_result = await db.execute(
        select(Member).where(
            Member.id == member_id, Member.organization_id == org_id
        )
    )
    if member_result.scalar_one_or_none() is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Member not found"
        )

    result = await db.execute(
        select(GroupMember).where(GroupMember.member_id == member_id)
    )
    memberships = result.scalars().all()

    return GroupMembersListOut(
        items=[GroupMemberOut.model_validate(gm) for gm in memberships],
        total=len(memberships),
    )
