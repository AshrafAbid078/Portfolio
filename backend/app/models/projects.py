import uuid
from datetime import date
from typing import Any

from sqlalchemy import Boolean, CheckConstraint, Date, ForeignKey, Index, Integer, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, JSONBType, TextArray, TimestampMixin, generate_uuid


class Project(Base, TimestampMixin):
    __tablename__ = "projects"
    __table_args__ = (
        CheckConstraint(
            "category IN ('web', 'fullstack', 'ml', 'dl', 'other')",
            name="ck_projects_category",
        ),
        CheckConstraint(
            "status IN ('live', 'in_progress', 'archived')",
            name="ck_projects_status",
        ),
        Index("ix_projects_published_featured_sort", "is_published", "featured", "sort_order"),
        Index("ix_projects_category", "category"),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=generate_uuid,
    )
    slug: Mapped[str] = mapped_column(String(120), unique=True, nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(140), nullable=False)
    summary: Mapped[str] = mapped_column(String(200), nullable=False)
    description_md: Mapped[str | None] = mapped_column(Text, nullable=True)
    category: Mapped[str] = mapped_column(String(16), nullable=False)
    status: Mapped[str] = mapped_column(String(16), default="live", nullable=False)
    role: Mapped[str | None] = mapped_column(String(120), nullable=True)
    tech_stack: Mapped[list[str]] = mapped_column(TextArray, default=list, nullable=False)
    highlights: Mapped[list[str]] = mapped_column(JSONBType, default=list, nullable=False)
    metrics: Mapped[list[dict[str, Any]]] = mapped_column(JSONBType, default=list, nullable=False)
    cover_image_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    gallery: Mapped[list[dict[str, str]]] = mapped_column(JSONBType, default=list, nullable=False)
    live_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    repo_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    demo_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("ml_demos.id", ondelete="SET NULL"),
        nullable=True,
    )
    featured: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_published: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    started_on: Mapped[date | None] = mapped_column(Date, nullable=True)
    ended_on: Mapped[date | None] = mapped_column(Date, nullable=True)
    sort_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    link_status: Mapped[dict[str, Any] | None] = mapped_column(JSONBType, nullable=True)

    demo = relationship("MLDemo", foreign_keys=[demo_id])
