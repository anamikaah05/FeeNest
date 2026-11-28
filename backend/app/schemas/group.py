"""
Pydantic schemas for Group CRUD and group membership management.
"""
from __future__ import annotations

import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel


# ============================================================
# Group
# ============================================================

class GroupCreate(BaseModel):
    name: str
    description: Optional[str] = None
    branch_id: Optional[uuid.UUID] = None


class GroupUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    branch_id: Optional[uuid.UUID] = None


class GroupStatusUpdate(BaseModel):
    is_active: bool


class GroupOut(BaseModel):
    id: uuid.UUID
    organization_id: uuid.UUID
    branch_id: Optional[uuid.UUID]
    name: str
    description: Optional[str]
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class GroupListOut(BaseModel):
    items: list[GroupOut]
    total: int


# ============================================================
# Group membership
# ============================================================

class AddMembersRequest(BaseModel):
    member_ids: list[uuid.UUID]


class GroupMemberOut(BaseModel):
    id: uuid.UUID
    group_id: uuid.UUID
    member_id: uuid.UUID
    joined_at: datetime

    model_config = {"from_attributes": True}


class GroupMembersListOut(BaseModel):
    items: list[GroupMemberOut]
    total: int
