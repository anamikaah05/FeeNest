"""
Auth router — login, refresh, /me
"""
from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException, Request, status
from sqlalchemy import select

from app.database import get_db
from app.dependencies import CurrentUser, DBDep
from app.models.user import User
from app.schemas.auth import (
    AccessTokenResponse,
    LoginRequest,
    RefreshRequest,
    TokenResponse,
    UserBrief,
)
from app.utils.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    verify_password,
)

router = APIRouter(prefix="/auth", tags=["Auth"])


# ---------------------------------------------------------------------------
# POST /auth/login
# ---------------------------------------------------------------------------

@router.post("/login", response_model=TokenResponse, status_code=status.HTTP_200_OK)
async def login(
    body: LoginRequest,
    request: Request,
    db: DBDep,
) -> TokenResponse:
    """
    Authenticate with email + password.
    Returns access_token, refresh_token, and brief user info.
    """
    result = await db.execute(select(User).where(User.email == body.email))
    user: User | None = result.scalar_one_or_none()

    if user is None or not verify_password(body.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is deactivated — contact your administrator",
        )

    # Update last_login_at
    user.last_login_at = datetime.now(tz=timezone.utc)
    await db.commit()
    await db.refresh(user)

    token_payload = {
        "sub": str(user.id),
        "role": user.role,
        "organization_id": str(user.organization_id) if user.organization_id else None,
    }

    return TokenResponse(
        access_token=create_access_token(token_payload),
        refresh_token=create_refresh_token(token_payload),
        user=UserBrief.model_validate(user),
    )


# ---------------------------------------------------------------------------
# POST /auth/refresh
# ---------------------------------------------------------------------------

@router.post(
    "/refresh", response_model=AccessTokenResponse, status_code=status.HTTP_200_OK
)
async def refresh(body: RefreshRequest, db: DBDep) -> AccessTokenResponse:
    """
    Exchange a valid refresh token for a new access token.
    """
    token_data = decode_token(body.refresh_token)

    if token_data.token_type != "refresh":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token type — supply a refresh token",
        )

    # Verify user still exists and is active
    import uuid
    result = await db.execute(
        select(User).where(User.id == uuid.UUID(token_data.sub))
    )
    user: User | None = result.scalar_one_or_none()
    if user is None or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found or inactive",
        )

    token_payload = {
        "sub": str(user.id),
        "role": user.role,
        "organization_id": str(user.organization_id) if user.organization_id else None,
    }

    return AccessTokenResponse(access_token=create_access_token(token_payload))


# ---------------------------------------------------------------------------
# GET /auth/me
# ---------------------------------------------------------------------------

@router.get("/me", response_model=UserBrief, status_code=status.HTTP_200_OK)
async def me(current_user: CurrentUser) -> UserBrief:
    """Return the authenticated user's profile."""
    return UserBrief.model_validate(current_user)
