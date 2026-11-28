"""
Pydantic schemas for Member CRUD.
"""
from __future__ import annotations

import uuid
from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel, EmailStr


class MemberCreate(BaseModel):
    full_name: str
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    roll_number: Optional[str] = None
    date_of_birth: Optional[date] = None
    address: Optional[str] = None
    branch_id: Optional[uuid.UUID] = None


class MemberUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    roll_number: Optional[str] = None
    date_of_birth: Optional[date] = None
    address: Optional[str] = None
    branch_id: Optional[uuid.UUID] = None


class MemberStatusUpdate(BaseModel):
    is_active: bool


class MemberOut(BaseModel):
    id: uuid.UUID
    organization_id: uuid.UUID
    branch_id: Optional[uuid.UUID]
    user_id: Optional[uuid.UUID]
    full_name: str
    email: Optional[str]
    phone: Optional[str]
    roll_number: Optional[str]
    date_of_birth: Optional[date]
    address: Optional[str]
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class MemberListOut(BaseModel):
    items: list[MemberOut]
    total: int
    page: int
    size: int
