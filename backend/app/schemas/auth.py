"""
Auth-related Pydantic schemas (login request, tokens, token payload).
"""
from __future__ import annotations

import uuid
from typing import Optional

from pydantic import BaseModel, EmailStr


# ---------------------------------------------------------------------------
# Request bodies
# ---------------------------------------------------------------------------

class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class RefreshRequest(BaseModel):
    refresh_token: str


# ---------------------------------------------------------------------------
# JWT internal payload
# ---------------------------------------------------------------------------

class TokenData(BaseModel):
    sub: str                           # user UUID as string
    role: Optional[str] = None
    organization_id: Optional[str] = None
    token_type: str = "access"


# ---------------------------------------------------------------------------
# Response bodies
# ---------------------------------------------------------------------------

class UserBrief(BaseModel):
    id: uuid.UUID
    email: str
    full_name: str
    role: str
    organization_id: Optional[uuid.UUID]

    model_config = {"from_attributes": True}


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserBrief


class AccessTokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
