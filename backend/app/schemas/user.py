"""
Pydantic schemas for User CRUD.
"""
from __future__ import annotations

import uuid
from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, EmailStr

from app.models.user import UserRole

# Roles that an org admin is allowed to create
AllowedCreateRole = Literal["org_admin", "finance_staff", "staff", "member"]


class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    role: AllowedCreateRole


class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    full_name: Optional[str] = None
    role: Optional[AllowedCreateRole] = None


class UserStatusUpdate(BaseModel):
    is_active: bool


class PasswordReset(BaseModel):
    new_password: str


class UserOut(BaseModel):
    id: uuid.UUID
    organization_id: Optional[uuid.UUID]
    email: str
    full_name: str
    role: str
    is_active: bool
    last_login_at: Optional[datetime]
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class UserListOut(BaseModel):
    items: list[UserOut]
    total: int
    page: int
    size: int
