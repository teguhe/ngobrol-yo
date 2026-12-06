"""Pydantic schemas and input sanitization helpers."""

import html
import re
from datetime import datetime
from typing import List, Literal, Optional
from pydantic import BaseModel, Field, field_validator


_HTML_TAG_RE = re.compile(r"<[^>]+>")


def sanitize_text(value: str) -> str:
    """Strip HTML tags and escape special characters to prevent XSS."""
    cleaned = _HTML_TAG_RE.sub("", value or "")
    return html.escape(cleaned.strip(), quote=True)


class UserProfile(BaseModel):
    id: int
    firebase_uid: str
    email: str
    display_name: Optional[str] = None
    avatar_url: Optional[str] = None
    role: Literal["learner", "super_admin"] = "learner"


class AuthSyncResponse(BaseModel):
    user: UserProfile
    is_super_admin: bool


class PersonaOut(BaseModel):
    id: int
    code: str
    name: str
    avatar_emoji: Optional[str] = None
    description: Optional[str] = None


class TopicOut(BaseModel):
    id: str
    title: str
    category: str
    description: str


class SessionCreateRequest(BaseModel):
    persona_id: int = Field(..., gt=0)
    dialect: Literal["US", "UK"] = "US"
    topic_type: Literal["preset", "custom"] = "preset"
    topic_title: str = Field(..., min_length=2, max_length=200)

    @field_validator("topic_title")
    @classmethod
    def clean_topic_title(cls, v: str) -> str:
        sanitized = sanitize_text(v)
        if len(sanitized) < 2:
            raise ValueError("topic_title must contain at least 2 valid characters")
        return sanitized


class SessionCreateResponse(BaseModel):
    session_id: int
    session_uuid: str
    dialect: Literal["US", "UK"]
    topic_title: str


class ChatMessageRequest(BaseModel):
    message_text: str = Field(..., min_length=1, max_length=2000)

    @field_validator("message_text")
    @classmethod
    def clean_message_text(cls, v: str) -> str:
        sanitized = sanitize_text(v)
        if not sanitized:
            raise ValueError("message_text cannot be empty")
        return sanitized


class ChatMessageResponse(BaseModel):
    user_message_id: int
    ai_message_id: int
    ai_reply: str
    grammar_feedback: Optional[str] = None
    dialect: Literal["US", "UK"]


class HistorySessionItem(BaseModel):
    id: int
    session_uuid: str
    dialect: Literal["US", "UK"]
    topic_type: Literal["preset", "custom"]
    topic_title: str
    status: Literal["active", "completed"]
    started_at: datetime
    ended_at: Optional[datetime] = None
    persona_name: str
    avatar_emoji: Optional[str] = None
    total_messages: int


class TranscriptMessageItem(BaseModel):
    id: int
    sender: Literal["user", "ai"]
    message_text: str
    grammar_feedback: Optional[str] = None
    created_at: datetime


class SessionTranscriptResponse(BaseModel):
    id: int
    session_uuid: str
    dialect: Literal["US", "UK"]
    topic_type: Literal["preset", "custom"]
    topic_title: str
    status: Literal["active", "completed"]
    started_at: datetime
    ended_at: Optional[datetime] = None
    persona_name: str
    avatar_emoji: Optional[str] = None
    messages: List[TranscriptMessageItem]


class AuditLogItem(BaseModel):
    id: int
    user_email: Optional[str] = None
    ip_address: Optional[str] = None
    action: str
    details: Optional[str] = None
    created_at: datetime
