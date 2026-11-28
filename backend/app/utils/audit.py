"""
Helper to persist audit log entries without blocking the request.
"""
from __future__ import annotations

import uuid
from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.audit import AuditLog


async def write_audit_log(
    db: AsyncSession,
    *,
    action: str,
    entity_type: str,
    user_id: uuid.UUID | None = None,
    organization_id: uuid.UUID | None = None,
    entity_id: str | None = None,
    description: str | None = None,
    old_value: dict[str, Any] | None = None,
    new_value: dict[str, Any] | None = None,
    ip_address: str | None = None,
) -> None:
    """
    Persist a single audit log entry.

    This is an *in-transaction* write; it will be committed together with
    the main business operation so we never get orphan log rows.
    """
    log = AuditLog(
        id=uuid.uuid4(),
        action=action,
        entity_type=entity_type,
        user_id=user_id,
        organization_id=organization_id,
        entity_id=entity_id,
        description=description,
        old_value=old_value,
        new_value=new_value,
        ip_address=ip_address,
    )
    db.add(log)
    # The caller is responsible for committing the session.
