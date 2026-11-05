import uuid
from datetime import UTC, datetime
from typing import Any

import sqlalchemy as sa
from sqlalchemy import DateTime
from sqlalchemy.dialects.postgresql import ARRAY, JSONB
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column
from sqlalchemy.types import TypeDecorator


class TextArray(TypeDecorator[list[str]]):
    """PostgreSQL ARRAY(Text) with fallback to JSON for SQLite testing."""

    impl = ARRAY(sa.Text)
    cache_ok = True

    def load_dialect_impl(self, dialect: sa.Dialect) -> sa.types.TypeEngine[Any]:
        if dialect.name == "postgresql":
            return dialect.type_descriptor(ARRAY(sa.Text))
        return dialect.type_descriptor(sa.JSON())

    def process_bind_param(self, value: Any, _dialect: sa.Dialect) -> Any:
        return value

    def process_result_value(self, value: Any, _dialect: sa.Dialect) -> Any:
        if value is None:
            return []
        return list(value)


class JSONBType(TypeDecorator[Any]):
    """PostgreSQL JSONB with fallback to JSON for SQLite testing."""

    impl = JSONB
    cache_ok = True

    def load_dialect_impl(self, dialect: sa.Dialect) -> sa.types.TypeEngine[Any]:
        if dialect.name == "postgresql":
            return dialect.type_descriptor(JSONB)
        return dialect.type_descriptor(sa.JSON())

    def process_bind_param(self, value: Any, _dialect: sa.Dialect) -> Any:
        return value

    def process_result_value(self, value: Any, _dialect: sa.Dialect) -> Any:
        return value


class Base(DeclarativeBase):
    pass


class TimestampMixin:
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(UTC),
        nullable=False,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(UTC),
        onupdate=lambda: datetime.now(UTC),
        nullable=False,
    )


def generate_uuid() -> uuid.UUID:
    return uuid.uuid4()
