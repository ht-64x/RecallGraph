"""Structured SSE event protocol and chat stream request schemas."""

import json
from typing import Literal

from pydantic import BaseModel, Field, field_validator

ChatMode = Literal["study", "practice", "review"]
SSEEventType = Literal[
    "status",
    "citation",
    "tool_call",
    "media",
    "token",
    "done",
    "error",
]

SSE_HEADERS: dict[str, str] = {
    "Cache-Control": "no-cache",
    "Connection": "keep-alive",
    "X-Accel-Buffering": "no",
}


class ChatStreamRequest(BaseModel):
    """Request payload for POST /api/chat/stream."""

    thread_id: str = Field(..., min_length=1)
    mode: ChatMode = "study"
    message: str = Field(..., min_length=1)
    document_ids: list[str] = Field(default_factory=list)

    @field_validator("thread_id", "message")
    @classmethod
    def validate_non_blank(cls, value: str) -> str:
        """Strip surrounding whitespace and reject blank values."""
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Field must not be blank")
        return cleaned


class StatusPayload(BaseModel):
    """Execution progress update emitted by agent/workflow nodes."""

    stage: str
    message: str


class CitationPayload(BaseModel):
    """Textbook retrieval citation reference."""

    chunk_id: str
    document_id: str
    chapter_path: str
    snippet: str
    score: float | None = None


class ToolCallPayload(BaseModel):
    """MCP or sandbox tool invocation status update."""

    tool_name: str
    status: str
    detail: str | None = None


class MediaPayload(BaseModel):
    """Lightweight interactive SVG/HTML media payload."""

    media_type: str
    title: str
    content: str


class TokenPayload(BaseModel):
    """Incremental answer text chunk."""

    delta: str


class DonePayload(BaseModel):
    """Terminal event emitted after stream completion."""

    thread_id: str
    mode: ChatMode
    finish_reason: str = "stop"


class ErrorPayload(BaseModel):
    """Structured in-stream error event emitted on failure after HTTP 200."""

    code: str
    message: str


def format_sse_event(event: SSEEventType, payload: BaseModel) -> str:
    """Serialize a typed payload into a standard SSE frame."""
    data = json.dumps(payload.model_dump(exclude_none=True), ensure_ascii=False)
    return f"event: {event}\ndata: {data}\n\n"
