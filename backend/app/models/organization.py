"""
Organization and Branch ORM models.
"""
from __future__ import annotations

import uuid

from sqlalchemy import Boolean, ForeignKey, String, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin


class Organization(Base, TimestampMixin):
    """Top-level tenant entity — every org-scoped resource links back here."""

    __tablename__ = "organizations"

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    type: Mapped[str] = mapped_column(
        String(50), nullable=False
    )  # school | college | academy | training_institute | other
    status: Mapped[str] = mapped_column(
        String(20), nullable=False, default="pending"
    )  # active | suspended | pending
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    phone: Mapped[str | None] = mapped_column(String(30), nullable=True)
    address: Mapped[str | None] = mapped_column(String(500), nullable=True)
    logo_url: Mapped[str | None] = mapped_column(String(1000), nullable=True)

    # --- relationships ---
    branches: Mapped[list["Branch"]] = relationship(
        "Branch", back_populates="organization", cascade="all, delete-orphan"
    )
    users: Mapped[list] = relationship("User", back_populates="organization")
    members: Mapped[list] = relationship("Member", back_populates="organization")
    groups: Mapped[list] = relationship("Group", back_populates="organization")


class Branch(Base, TimestampMixin):
    """A physical or logical branch that belongs to an Organization."""

    __tablename__ = "branches"

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    organization_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("organizations.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    address: Mapped[str | None] = mapped_column(String(500), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)

    # --- relationships ---
    organization: Mapped["Organization"] = relationship(
        "Organization", back_populates="branches"
    )
    members: Mapped[list] = relationship("Member", back_populates="branch")
    groups: Mapped[list] = relationship("Group", back_populates="branch")
