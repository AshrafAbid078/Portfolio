from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from sqlalchemy import text

from app.api.deps import DBSession
from app.api.v1.admin.blog_posts import router as admin_blog_posts_router
from app.api.v1.admin.demos import router as admin_demos_router
from app.api.v1.admin.experiences import router as admin_experiences_router
from app.api.v1.admin.media import router as admin_media_router
from app.api.v1.admin.messages import router as admin_messages_router
from app.api.v1.admin.profile import router as admin_profile_router
from app.api.v1.admin.projects import router as admin_projects_router
from app.api.v1.admin.settings import router as admin_settings_router
from app.api.v1.admin.skill_categories import (
    router as admin_skill_categories_router,
)
from app.api.v1.admin.skills import router as admin_skills_router
from app.api.v1.admin.social_links import router as admin_social_links_router
from app.api.v1.admin.testimonials import router as admin_testimonials_router
from app.api.v1.admin.tools import router as admin_tools_router
from app.api.v1.auth import router as auth_router
from app.api.v1.public import router as public_router
from app.core.config import get_settings
from app.core.errors import register_error_handlers
from app.core.logging import RequestLoggingMiddleware, logger
from app.core.rate_limit import limiter
from app.db.session import engine


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    logger.info("Starting up Portfolio API...")
    yield
    logger.info("Shutting down Portfolio API...")
    await engine.dispose()


def create_app() -> FastAPI:
    settings = get_settings()

    app = FastAPI(
        title="Portfolio API",
        version="0.1.0",
        description="FastAPI backend for admin-managed developer portfolio",
        docs_url="/docs" if settings.show_docs else None,
        redoc_url="/redoc" if settings.show_docs else None,
        openapi_url="/openapi.json" if settings.show_docs else None,
        lifespan=lifespan,
    )

    # State & Rate Limiter
    app.state.limiter = limiter
    app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

    # Middleware
    app.add_middleware(RequestLoggingMiddleware)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[settings.FRONTEND_ORIGIN.rstrip("/")],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Register standardized error handlers
    register_error_handlers(app)

    # Health endpoints
    @app.get("/api/v1/health", tags=["Health"])
    async def health_check() -> dict[str, str]:
        return {"status": "ok"}

    @app.get("/api/v1/health/db", tags=["Health"])
    async def db_health_check(
        db: DBSession,
    ) -> JSONResponse:
        try:
            await db.execute(text("SELECT 1"))
            return JSONResponse(
                status_code=status.HTTP_200_OK,
                content={"status": "ok", "database": "connected"},
            )
        except Exception as e:
            logger.error(f"Database health check failed: {e}")
            return JSONResponse(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                content={"status": "error", "database": "unavailable"},
            )

    # Mount Auth & Public routers
    app.include_router(auth_router, prefix="/api/v1")
    app.include_router(public_router, prefix="/api/v1")

    # Mount Admin routers under /api/v1/admin
    app.include_router(admin_profile_router, prefix="/api/v1/admin")
    app.include_router(admin_settings_router, prefix="/api/v1/admin")
    app.include_router(admin_social_links_router, prefix="/api/v1/admin")
    app.include_router(admin_projects_router, prefix="/api/v1/admin")
    app.include_router(admin_skill_categories_router, prefix="/api/v1/admin")
    app.include_router(admin_skills_router, prefix="/api/v1/admin")
    app.include_router(admin_experiences_router, prefix="/api/v1/admin")
    app.include_router(admin_testimonials_router, prefix="/api/v1/admin")
    app.include_router(admin_blog_posts_router, prefix="/api/v1/admin")
    app.include_router(admin_demos_router, prefix="/api/v1/admin")
    app.include_router(admin_media_router, prefix="/api/v1/admin")
    app.include_router(admin_messages_router, prefix="/api/v1/admin")
    app.include_router(admin_tools_router, prefix="/api/v1/admin")

    return app


app = create_app()
