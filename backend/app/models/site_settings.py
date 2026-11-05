from datetime import UTC, datetime
from typing import Any

from sqlalchemy import Boolean, CheckConstraint, DateTime, SmallInteger, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base, JSONBType, TextArray


class SiteSettings(Base):
    __tablename__ = "site_settings"
    __table_args__ = (
        CheckConstraint("id = 1", name="ck_settings_singleton"),
        CheckConstraint(
            "default_theme IN ('system', 'light', 'dark')",
            name="ck_settings_theme",
        ),
    )

    id: Mapped[int] = mapped_column(SmallInteger, primary_key=True, default=1)
    site_title: Mapped[str] = mapped_column(String(120), nullable=False)
    site_description: Mapped[str] = mapped_column(String(300), nullable=False)
    og_image_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    default_theme: Mapped[str] = mapped_column(String(8), default="system", nullable=False)
    section_flags: Mapped[dict[str, Any]] = mapped_column(
        JSONBType,
        default=lambda: {
            "projects": True,
            "skills": True,
            "experience": True,
            "demos": True,
            "testimonials": True,
            "blog": True,
            "contact": True,
        },
        nullable=False,
    )
    contact_enabled: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    contact_notify_email: Mapped[str | None] = mapped_column(String(255), nullable=True)
    allowed_embed_hosts: Mapped[list[str]] = mapped_column(
        TextArray, default=list, nullable=False
    )
    footer_text: Mapped[str | None] = mapped_column(String(200), nullable=True)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(UTC),
        onupdate=lambda: datetime.now(UTC),
        nullable=False,
    )
