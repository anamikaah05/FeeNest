"""
Pydantic schemas for Organization and Branch CRUD.
"""
from __future__ import annotations

import uuid
from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, EmailStr, Field


# ============================================================
# Organization
# ============================================================

OrgType = Literal["school", "college", "academy", "training_institute", "other"]
OrgStatus = Literal["active", "suspended", "pending"]


class OrganizationCreate(BaseModel):
    name: str
    type: OrgType
    email: EmailStr
    phone: Optional[str] = None
    address: Optional[str] = None
    logo_url: Optional[str] = None
    # Admin user created alongside the org
    admin_full_name: str
    admin_email: EmailStr
    admin_password: str


class OrganizationUpdate(BaseModel):
    name: Optional[str] = None
    type: Optional[OrgType] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    logo_url: Optional[str] = None


class OrganizationStatusUpdate(BaseModel):
    status: OrgStatus


class OrganizationAdminPasswordReset(BaseModel):
    new_password: str = Field(..., min_length=6)


class OrganizationOut(BaseModel):
    id: uuid.UUID
    name: str
    type: str
    status: str
    email: str
    phone: Optional[str]
    address: Optional[str]
    logo_url: Optional[str]
    admin_email: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class OrganizationListOut(BaseModel):
    items: list[OrganizationOut]
    total: int
    page: int
    size: int


# ============================================================
# Branch
# ============================================================

class BranchCreate(BaseModel):
    name: str
    address: Optional[str] = None


class BranchUpdate(BaseModel):
    name: Optional[str] = None
    address: Optional[str] = None


class BranchStatusUpdate(BaseModel):
    is_active: bool


class BranchOut(BaseModel):
    id: uuid.UUID
    organization_id: uuid.UUID
    name: str
    address: Optional[str]
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class BranchListOut(BaseModel):
    items: list[BranchOut]
    total: int
