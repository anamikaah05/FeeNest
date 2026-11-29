"""
Groups router — Org Admin only.
Covers group CRUD and member-assignment operations.
All queries are automatically scoped to the caller's organisation_id.
"""
from __future__ import annotations

import uuid

from fastapi import APIRouter, HTTPException, Request, status
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError

from app.dependencies import DBDep, OrgAdminDep, OrgIdDep
from app.models.group import Group, GroupMember
from app.models.member import Member
from app.schemas.group import (
    AddMembersRequest,
    GroupCreate,
    GroupListOut,
    GroupMemberOut,
    GroupMembersListOut,
    GroupOut,
    GroupStatusUpdate,
    GroupUpdate,
)
from app.utils.audit import write_audit_log

router = APIRouter(prefix="/groups", tags=["Groups"])


# ---------------------------------------------------------------------------
# GET /groups
# ---------------------------------------------------------------------------

@router.get("", response_model=GroupListOut, status_code=status.HTTP_200_OK)
async def list_groups(
    db: DBDep,
    _admin: OrgAdminDep,
    org_id: OrgIdDep,
) -> GroupListOut:
    """List all groups in the caller's organisation."""
    result = await db.execute(
        select(Group)
        .where(Group.organization_id == org_id)
        .order_by(Group.name)
    )
    groups = result.scalars().all()

    count_result = await db.execute(
        select(func.count()).select_from(
            select(Group).where(Group.organization_id == org_id).subquery()
        )
    )
    total: int = count_result.scalar_one()

    return GroupListOut(
        items=[GroupOut.model_validate(g) for g in groups],
        total=total,
    )


# ---------------------------------------------------------------------------
# POST /groups
# ---------------------------------------------------------------------------

@router.post("", response_model=GroupOut, status_code=status.HTTP_201_CREATED)
async def create_group(
    body: GroupCreate,
    request: Request,
    db: DBDep,
    admin: OrgAdminDep,
    org_id: OrgIdDep,
) -> GroupOut:
    """Create a new group within the caller's organisation."""
    group = Group(
        id=uuid.uuid4(),
        organization_id=org_id,
        branch_id=body.branch_id,
        name=body.name,
        description=body.description,
        is_active=True,
    )
    db.add(group)

    await write_audit_log(
        db,
        action="CREATE_GROUP",
        entity_type="group",
        user_id=admin.id,
        organization_id=org_id,
        entity_id=str(group.id),
        new_value={"name": group.name, "description": group.description},
        ip_address=request.client.host if request.client else None,
    )

    await db.commit()
    await db.refresh(group)
    return GroupOut.model_validate(group)


# ---------------------------------------------------------------------------
# GET /groups/{id}
# ---------------------------------------------------------------------------

@router.get("/{group_id}", response_model=GroupOut, status_code=status.HTTP_200_OK)
async def get_group(
    group_id: uuid.UUID,
    db: DBDep,
    _admin: OrgAdminDep,
    org_id: OrgIdDep,
) -> GroupOut:
    """Fetch a single group — enforces org scoping."""
    result = await db.execute(
        select(Group).where(Group.id == group_id, Group.organization_id == org_id)
    )
    group = result.scalar_one_or_none()
    if group is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Group not found"
        )
    return GroupOut.model_validate(group)


# ---------------------------------------------------------------------------
# PUT /groups/{id}
# ---------------------------------------------------------------------------

@router.put("/{group_id}", response_model=GroupOut, status_code=status.HTTP_200_OK)
async def update_group(
    group_id: uuid.UUID,
    body: GroupUpdate,
    request: Request,
    db: DBDep,
    admin: OrgAdminDep,
    org_id: OrgIdDep,
) -> GroupOut:
    """Update a group's metadata."""
    result = await db.execute(
        select(Group).where(Group.id == group_id, Group.organization_id == org_id)
    )
    group = result.scalar_one_or_none()
    if group is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Group not found"
        )

    old_data = {
        "name": group.name,
        "description": group.description,
        "branch_id": str(group.branch_id) if group.branch_id else None,
    }
    update_data = body.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(group, field, value)

    await write_audit_log(
        db,
        action="UPDATE_GROUP",
        entity_type="group",
        user_id=admin.id,
        organization_id=org_id,
        entity_id=str(group.id),
        old_value=old_data,
        new_value={k: str(v) if isinstance(v, uuid.UUID) else v for k, v in update_data.items()},
        ip_address=request.client.host if request.client else None,
    )

    await db.commit()
    await db.refresh(group)
    return GroupOut.model_validate(group)


# ---------------------------------------------------------------------------
# PATCH /groups/{id}/status
# ---------------------------------------------------------------------------

@router.patch(
    "/{group_id}/status", response_model=GroupOut, status_code=status.HTTP_200_OK
)
async def update_group_status(
    group_id: uuid.UUID,
    body: GroupStatusUpdate,
    request: Request,
    db: DBDep,
    admin: OrgAdminDep,
    org_id: OrgIdDep,
) -> GroupOut:
    """Activate or deactivate a group."""
    result = await db.execute(
        select(Group).where(Group.id == group_id, Group.organization_id == org_id)
    )
    group = result.scalar_one_or_none()
    if group is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Group not found"
        )

    old_active = group.is_active
    group.is_active = body.is_active

    await write_audit_log(
        db,
        action="UPDATE_GROUP_STATUS",
        entity_type="group",
        user_id=admin.id,
        organization_id=org_id,
        entity_id=str(group.id),
        old_value={"is_active": old_active},
        new_value={"is_active": body.is_active},
        ip_address=request.client.host if request.client else None,
    )

    await db.commit()
    await db.refresh(group)
    return GroupOut.model_validate(group)


# ---------------------------------------------------------------------------
# POST /groups/{id}/members  — add members
# ---------------------------------------------------------------------------

@router.post(
    "/{group_id}/members",
    response_model=GroupMembersListOut,
    status_code=status.HTTP_201_CREATED,
)
async def add_members_to_group(
    group_id: uuid.UUID,
    body: AddMembersRequest,
    request: Request,
    db: DBDep,
    admin: OrgAdminDep,
    org_id: OrgIdDep,
) -> GroupMembersListOut:
    """
    Add one or more members to a group.
    Members that are already in the group are silently skipped (idempotent).
    """
    # Verify group exists and belongs to this org
    group_result = await db.execute(
        select(Group).where(Group.id == group_id, Group.organization_id == org_id)
    )
    if group_result.scalar_one_or_none() is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Group not found"
        )

    # Verify all requested members belong to this org
    member_result = await db.execute(
        select(Member).where(
            Member.id.in_(body.member_ids),
            Member.organization_id == org_id,
        )
    )
    valid_members = {m.id for m in member_result.scalars().all()}

    invalid_ids = set(body.member_ids) - valid_members
    if invalid_ids:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Members not found in this organisation: {[str(i) for i in invalid_ids]}",
        )

    # Fetch already-existing memberships to skip them
    existing_result = await db.execute(
        select(GroupMember).where(
            GroupMember.group_id == group_id,
            GroupMember.member_id.in_(body.member_ids),
        )
    )
    already_in_group = {gm.member_id for gm in existing_result.scalars().all()}

    new_memberships: list[GroupMember] = []
    for member_id in body.member_ids:
        if member_id not in already_in_group:
            gm = GroupMember(
                id=uuid.uuid4(),
                group_id=group_id,
                member_id=member_id,
            )
            db.add(gm)
            new_memberships.append(gm)

    if new_memberships:
        await write_audit_log(
            db,
            action="ADD_MEMBERS_TO_GROUP",
            entity_type="group",
            user_id=admin.id,
            organization_id=org_id,
            entity_id=str(group_id),
            new_value={"added_member_ids": [str(gm.member_id) for gm in new_memberships]},
            ip_address=request.client.host if request.client else None,
        )
        await db.commit()

    # Return full current list of memberships in group
    all_result = await db.execute(
        select(GroupMember).where(GroupMember.group_id == group_id)
    )
    all_memberships = all_result.scalars().all()

    return GroupMembersListOut(
        items=[GroupMemberOut.model_validate(gm) for gm in all_memberships],
        total=len(all_memberships),
    )


# ---------------------------------------------------------------------------
# DELETE /groups/{id}/members/{member_id}
# ---------------------------------------------------------------------------

@router.delete(
    "/{group_id}/members/{member_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    response_model=None,
)
async def remove_member_from_group(
    group_id: uuid.UUID,
    member_id: uuid.UUID,
    request: Request,
    db: DBDep,
    admin: OrgAdminDep,
    org_id: OrgIdDep,
) -> None:
    """Remove a member from a group."""
    # Verify group belongs to this org
    group_result = await db.execute(
        select(Group).where(Group.id == group_id, Group.organization_id == org_id)
    )
    if group_result.scalar_one_or_none() is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Group not found"
        )

    gm_result = await db.execute(
        select(GroupMember).where(
            GroupMember.group_id == group_id, GroupMember.member_id == member_id
        )
    )
    gm = gm_result.scalar_one_or_none()
    if gm is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Member is not in this group",
        )

    await db.delete(gm)

    await write_audit_log(
        db,
        action="REMOVE_MEMBER_FROM_GROUP",
        entity_type="group",
        user_id=admin.id,
        organization_id=org_id,
        entity_id=str(group_id),
        old_value={"removed_member_id": str(member_id)},
        ip_address=request.client.host if request.client else None,
    )

    await db.commit()


# ---------------------------------------------------------------------------
# GET /groups/{id}/members
# ---------------------------------------------------------------------------

@router.get(
    "/{group_id}/members",
    response_model=GroupMembersListOut,
    status_code=status.HTTP_200_OK,
)
async def list_group_members(
    group_id: uuid.UUID,
    db: DBDep,
    _admin: OrgAdminDep,
    org_id: OrgIdDep,
) -> GroupMembersListOut:
    """List all members currently in a group."""
    group_result = await db.execute(
        select(Group).where(Group.id == group_id, Group.organization_id == org_id)
    )
    if group_result.scalar_one_or_none() is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Group not found"
        )

    result = await db.execute(
        select(GroupMember).where(GroupMember.group_id == group_id)
    )
    memberships = result.scalars().all()

    return GroupMembersListOut(
        items=[GroupMemberOut.model_validate(gm) for gm in memberships],
        total=len(memberships),
    )
