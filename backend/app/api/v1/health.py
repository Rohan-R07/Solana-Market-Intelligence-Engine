import time
from datetime import datetime, timezone
from typing import Literal

from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from sqlalchemy.engine import Engine
from starlette.concurrency import run_in_threadpool

from app.database import check_database

router = APIRouter(tags=["health"])


class HealthResponse(BaseModel):
    status: Literal["ok"]
    app: str
    version: str
    environment: str
    timestamp: datetime


class DependencyStatus(BaseModel):
    status: Literal["up", "down"]
    latency_ms: float | None = None
    error: str | None = None


class ReadinessResponse(BaseModel):
    status: Literal["ready", "not_ready"]
    checks: dict[str, DependencyStatus]
    timestamp: datetime


@router.get("/health", response_model=HealthResponse)
async def health(request: Request) -> HealthResponse:
    settings = request.app.state.settings
    return HealthResponse(
        status="ok",
        app=settings.app_name,
        version=request.app.version,
        environment=settings.app_env,
        timestamp=datetime.now(timezone.utc),
    )


@router.get("/health/ready", response_model=ReadinessResponse)
async def readiness(request: Request) -> JSONResponse:
    engine: Engine = request.app.state.engine
    started = time.perf_counter()
    try:
        # Database checks are blocking; run them in a worker thread to keep the event loop free.
        await run_in_threadpool(check_database, engine)
        database = DependencyStatus(
            status="up",
            latency_ms=round((time.perf_counter() - started) * 1000, 2),
        )
    except Exception as exc:  # noqa: BLE001 - any failure means the dependency is down
        # Report only the exception type; connection strings and driver messages may contain credentials.
        database = DependencyStatus(status="down", error=type(exc).__name__)

    ready = database.status == "up"
    body = ReadinessResponse(
        status="ready" if ready else "not_ready",
        checks={"database": database},
        timestamp=datetime.now(timezone.utc),
    )
    return JSONResponse(
        status_code=200 if ready else 503,
        content=body.model_dump(mode="json"),
    )
