import os
from functools import lru_cache
from typing import Literal

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=(".env", "backend/.env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    APP_ENV: Literal["development", "production", "test"] = "development"
    DATABASE_URL: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/portfolio"
    SECRET_KEY: str = "default-dev-secret-key-at-least-64-characters-long-for-jwt-signing-purpose"
    SESSION_DAYS: int = 7
    ADMIN_EMAIL: str = "admin@example.com"
    ADMIN_PASSWORD: str | None = None

    FRONTEND_ORIGIN: str = "http://localhost:3000"
    FRONTEND_REVALIDATE_URL: str = "http://localhost:3000/api/revalidate"
    REVALIDATE_SECRET: str = "default-dev-revalidate-secret"

    CLOUDINARY_CLOUD_NAME: str = ""
    CLOUDINARY_API_KEY: str = ""
    CLOUDINARY_API_SECRET: str = ""

    RESEND_API_KEY: str = ""
    MAIL_FROM: str = "Portfolio <onboarding@resend.dev>"
    CONTACT_NOTIFY_EMAIL: str = "admin@example.com"

    TURNSTILE_SECRET_KEY: str = "1x0000000000000000000000000000000AA"
    RATE_LIMIT_CONTACT: str = "5/hour"
    SENTRY_DSN: str | None = None
    DOCS_ENABLED: bool | None = None

    @field_validator("DATABASE_URL")
    @classmethod
    def assemble_db_connection(cls, v: str, info) -> str:
        if info.data.get("APP_ENV") == "test" or os.environ.get("APP_ENV") == "test":
            return "sqlite+aiosqlite:///:memory:"
        if v.startswith("postgres://"):
            v = v.replace("postgres://", "postgresql+asyncpg://", 1)
        elif v.startswith("postgresql://") and "+asyncpg" not in v:
            v = v.replace("postgresql://", "postgresql+asyncpg://", 1)
        # asyncpg compatibility for Neon / cloud Postgres query parameters
        if "sslmode=" in v:
            v = v.replace("sslmode=", "ssl=")
        if "channel_binding=" in v:
            import re

            v = re.sub(r"&channel_binding=[^&]+", "", v)
            v = re.sub(r"\?channel_binding=[^&]+(&|$)", "?", v).rstrip("?")
        return v

    @property
    def is_production(self) -> bool:
        return self.APP_ENV == "production"

    @property
    def show_docs(self) -> bool:
        if self.DOCS_ENABLED is not None:
            return self.DOCS_ENABLED
        return not self.is_production


@lru_cache
def get_settings() -> Settings:
    settings = Settings()
    if settings.is_production:
        if "default" in settings.SECRET_KEY or len(settings.SECRET_KEY) < 32:
            raise ValueError(
                "SECRET_KEY must be a secure random string of at least 32 characters in production"
            )
        if not settings.DATABASE_URL:
            raise ValueError("DATABASE_URL is required in production")
    return settings
