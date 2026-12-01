import pytest

from app.core.config import Settings, get_settings


def test_production_disables_docs_by_default() -> None:
    s = Settings(
        _env_file=None,
        APP_ENV="production",
        DATABASE_URL="postgresql://user:pass@ep-prod.aws.neon.tech/neondb?sslmode=require&channel_binding=require",
        SECRET_KEY="a" * 64,
    )
    assert s.is_production is True
    assert s.show_docs is False


def test_neon_database_url_normalization(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("APP_ENV", "production")
    s = Settings(
        _env_file=None,
        APP_ENV="production",
        DATABASE_URL="postgresql://user:pass@ep-prod.aws.neon.tech/neondb?sslmode=require&channel_binding=require",
        SECRET_KEY="a" * 64,
    )
    assert s.DATABASE_URL.startswith("postgresql+asyncpg://")
    assert "ssl=require" in s.DATABASE_URL
    assert "sslmode=" not in s.DATABASE_URL
    assert "channel_binding=" not in s.DATABASE_URL


def test_production_rejects_default_or_short_secret_key(monkeypatch: pytest.MonkeyPatch) -> None:
    get_settings.cache_clear()
    monkeypatch.setenv("APP_ENV", "production")
    monkeypatch.setenv("SECRET_KEY", "short-key")
    monkeypatch.setenv(
        "DATABASE_URL",
        "postgresql+asyncpg://user:pass@ep-prod.aws.neon.tech/neondb?ssl=require",
    )
    try:
        with pytest.raises(ValueError, match="SECRET_KEY"):
            get_settings()
    finally:
        get_settings.cache_clear()
