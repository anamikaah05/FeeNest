"""
FastAPI dependency functions:
  - get_db          → yields AsyncSession
  - get_current_user → parses Bearer token, loads User row
  - Role guards      → raise 403 when caller lacks required role
  - get_org_id       → extracts org UUID from authenticated user
"""
from __future__ import annotations

import uuid
from typing import Annotated

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.user import User, UserRole
from app.utils.security import decode_token

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")

# ---------------------------------------------------------------------------
# DB session
# ---------------------------------------------------------------------------

DBDep = Annotated[AsyncSession, Depends(get_db)]


# ---------------------------------------------------------------------------
# Current user
# ---------------------------------------------------------------------------

async def get_current_user(
    token: Annotated[str, Depends(oauth2_scheme)],
    db: DBDep,
) -> User:
    """
    Decode the Bearer JWT and return the matching active User row.
    Raises 401 for invalid/expired tokens and inactive users.
    """
    token_data = decode_token(token)

    if token_data.token_type != "access":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token type — use an access token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    result = await db.execute(
        select(User).where(User.id == uuid.UUID(token_data.sub))
    )
    user = result.scalar_one_or_none()

    if user is None or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found or inactive",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return user


CurrentUser = Annotated[User, Depends(get_current_user)]


# ---------------------------------------------------------------------------
# Role guards
# ---------------------------------------------------------------------------

def require_platform_admin(current_user: CurrentUser) -> User:
    """Allow only PLATFORM_ADMIN."""
    if current_user.role != UserRole.PLATFORM_ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Platform admin access required",
        )
    return current_user


def require_org_admin(current_user: CurrentUser) -> User:
    """Allow ORG_ADMIN and PLATFORM_ADMIN."""
    if current_user.role not in (UserRole.ORG_ADMIN, UserRole.PLATFORM_ADMIN):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Organisation admin access required",
        )
    return current_user


def require_finance_or_above(current_user: CurrentUser) -> User:
    """Allow PLATFORM_ADMIN, ORG_ADMIN, FINANCE_STAFF."""
    allowed = {UserRole.PLATFORM_ADMIN, UserRole.ORG_ADMIN, UserRole.FINANCE_STAFF}
    if current_user.role not in allowed:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Finance staff access or above required",
        )
    return current_user


def require_staff_or_above(current_user: CurrentUser) -> User:
    """Allow any role except MEMBER."""
    if current_user.role == UserRole.MEMBER:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Staff access or above required",
        )
    return current_user


# ---------------------------------------------------------------------------
# Org-id extractor
# ---------------------------------------------------------------------------

def get_org_id(current_user: CurrentUser) -> uuid.UUID:
    """
    Return the organisation_id of the current user.
    Raises 400 if the user has no org (i.e. is a platform admin calling an
    org-scoped endpoint incorrectly).
    """
    if current_user.organization_id is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This endpoint requires an organisation-scoped user",
        )
    return current_user.organization_id


# ---------------------------------------------------------------------------
# Typed dependency aliases
# ---------------------------------------------------------------------------

PlatformAdminDep = Annotated[User, Depends(require_platform_admin)]
OrgAdminDep = Annotated[User, Depends(require_org_admin)]
FinanceOrAboveDep = Annotated[User, Depends(require_finance_or_above)]
StaffOrAboveDep = Annotated[User, Depends(require_staff_or_above)]
OrgIdDep = Annotated[uuid.UUID, Depends(get_org_id)]
