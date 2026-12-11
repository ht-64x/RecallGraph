"""FastAPI application entrypoint, lifespan management, and health probe."""

import asyncio
import logging
import sys
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from typing import Literal

import psycopg
from fastapi import FastAPI
from fastapi.responses import JSONResponse, StreamingResponse
from openai import (
    APIConnectionError,
    APIError,
    APITimeoutError,
    AsyncOpenAI,
    AuthenticationError,
    RateLimitError,
)
from psycopg_pool import AsyncConnectionPool, PoolTimeout
from pydantic import BaseModel

from .config import Settings, get_settings
from .db.session import check_db_health, create_db_pool
from .schemas.sse import (
    SSE_HEADERS,
    ChatStreamRequest,
    DonePayload,
    ErrorPayload,
    StatusPayload,
    TokenPayload,
    format_sse_event,
)

if sys.platform == "win32":
    asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())

logger = logging.getLogger(__name__)


class HealthResponse(BaseModel):
    """Schema returned by the /health readiness endpoint."""

    status: Literal["ok", "degraded"]
    database: Literal["ok", "error"]
    pgvector: str
    detail: str | None = None


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    """Initialize settings, async PostgreSQL pool, and LLM client."""
    settings = get_settings()
    pool = create_db_pool(settings.database_url)
    await pool.open()
    llm_client = AsyncOpenAI(
        api_key=settings.llm_api_key.get_secret_value(),
        base_url=settings.llm_base_url,
        timeout=30.0,
    )
    app.state.settings = settings
    app.state.db_pool = pool
    app.state.llm_client = llm_client
    try:
        yield
    finally:
        try:
            await llm_client.close()
        finally:
            await pool.close()


app = FastAPI(title="RecallGraph Backend", version="0.1.0", lifespan=lifespan)


@app.get("/health", response_model=HealthResponse)
async def health_check() -> JSONResponse:
    """Check PostgreSQL connectivity and pgvector extension availability."""
    pool: AsyncConnectionPool = app.state.db_pool
    try:
        pgvector_version = await check_db_health(pool, timeout=3.0)
    except (psycopg.Error, PoolTimeout, OSError) as exc:
        logger.warning(
            "Database health probe failed (%s)",
            type(exc).__name__,
        )
        payload = HealthResponse(
            status="degraded",
            database="error",
            pgvector="unknown",
            detail="Database connection failed",
        )
        return JSONResponse(status_code=503, content=payload.model_dump())

    if pgvector_version is None:
        logger.warning("Database health probe degraded: pgvector extension missing")
        payload = HealthResponse(
            status="degraded",
            database="ok",
            pgvector="missing",
            detail="pgvector extension is not installed",
        )
        return JSONResponse(status_code=503, content=payload.model_dump())

    payload = HealthResponse(
        status="ok",
        database="ok",
        pgvector=pgvector_version,
    )
    return JSONResponse(status_code=200, content=payload.model_dump())


@app.post("/api/chat/stream")
async def chat_stream(request: ChatStreamRequest) -> StreamingResponse:
    """Stream LLM responses using structured SSE events."""
    settings: Settings = app.state.settings
    llm_client: AsyncOpenAI = app.state.llm_client

    async def event_generator() -> AsyncIterator[str]:
        yield format_sse_event(
            "status",
            StatusPayload(stage="llm_generating", message="正在生成回答"),
        )
        finish_reason = "stop"
        try:
            stream = await llm_client.chat.completions.create(
                model=settings.llm_model,
                messages=[{"role": "user", "content": request.message}],
                stream=True,
            )
            async for chunk in stream:
                if not chunk.choices:
                    continue
                choice = chunk.choices[0]
                if choice.finish_reason:
                    finish_reason = choice.finish_reason
                delta = choice.delta.content
                if delta:
                    yield format_sse_event("token", TokenPayload(delta=delta))
            yield format_sse_event(
                "done",
                DonePayload(
                    thread_id=request.thread_id,
                    mode=request.mode,
                    finish_reason=finish_reason,
                ),
            )
        except AuthenticationError:
            logger.warning(
                "LLM authentication failed during SSE stream (thread_id=%s)",
                request.thread_id,
            )
            yield format_sse_event(
                "error",
                ErrorPayload(
                    code="llm_auth_error",
                    message="LLM API authentication failed",
                ),
            )
        except APITimeoutError:
            logger.warning(
                "LLM request timed out during SSE stream (thread_id=%s)",
                request.thread_id,
            )
            yield format_sse_event(
                "error",
                ErrorPayload(
                    code="llm_timeout",
                    message="LLM request timed out",
                ),
            )
        except RateLimitError:
            logger.warning(
                "LLM rate limit exceeded during SSE stream (thread_id=%s)",
                request.thread_id,
            )
            yield format_sse_event(
                "error",
                ErrorPayload(
                    code="llm_rate_limit",
                    message="LLM rate limit exceeded",
                ),
            )
        except (APIConnectionError, APIError) as exc:
            logger.warning(
                "LLM API error during SSE stream (%s, thread_id=%s)",
                type(exc).__name__,
                request.thread_id,
            )
            yield format_sse_event(
                "error",
                ErrorPayload(
                    code="llm_api_error",
                    message="Upstream LLM service error",
                ),
            )
        except Exception as exc:
            logger.exception(
                "Unexpected error during SSE stream (%s, thread_id=%s)",
                type(exc).__name__,
                request.thread_id,
            )
            yield format_sse_event(
                "error",
                ErrorPayload(
                    code="internal_error",
                    message="Internal streaming error",
                ),
            )

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers=SSE_HEADERS,
    )
