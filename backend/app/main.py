from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    # Startup tasks (DB pool, etc. configured in Phase 1)
    yield
    # Shutdown tasks


def create_app() -> FastAPI:
    app = FastAPI(
        title="Portfolio API",
        version="0.1.0",
        description="FastAPI backend for admin-managed developer portfolio",
        lifespan=lifespan,
    )

    # Allow local frontend by default
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://localhost:3000"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.get("/api/v1/health", tags=["Health"])
    async def health_check() -> dict[str, str]:
        return {"status": "ok"}

    return app


app = create_app()
