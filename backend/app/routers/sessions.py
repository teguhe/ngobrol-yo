"""Chat session creation and interactive messaging router."""

import uuid
from fastapi import APIRouter, Depends, HTTPException, Request, status

from app.auth import get_current_user, log_audit
from app.database import call_sp
from app.llm import generate_chat_reply
from app.schemas import (
    ChatMessageRequest,
    ChatMessageResponse,
    SessionCreateRequest,
    SessionCreateResponse,
    UserProfile,
)

router = APIRouter(prefix="/api/sessions", tags=["sessions"])


@router.post("/create", response_model=SessionCreateResponse, status_code=status.HTTP_201_CREATED)
def create_session(
    payload: SessionCreateRequest,
    request: Request,
    current_user: UserProfile = Depends(get_current_user),
) -> SessionCreateResponse:
    """Create a new chat session via sp_create_chat_session."""
    session_uuid = str(uuid.uuid4())
    rows = call_sp(
        "sp_create_chat_session",
        (
            current_user.id,
            payload.persona_id,
            payload.dialect,
            payload.topic_type,
            payload.topic_title,
            session_uuid,
        ),
    )
    if not rows:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create chat session",
        )

    log_audit(
        current_user.email,
        request,
        "SESSION_CREATE",
        f"session_uuid={session_uuid} dialect={payload.dialect}",
    )
    return SessionCreateResponse(
        session_id=rows[0]["session_id"],
        session_uuid=rows[0]["session_uuid"],
        dialect=payload.dialect,
        topic_title=payload.topic_title,
    )


@router.post("/{session_id}/message", response_model=ChatMessageResponse)
async def send_message(
    session_id: int,
    payload: ChatMessageRequest,
    current_user: UserProfile = Depends(get_current_user),
) -> ChatMessageResponse:
    """Process user message, run LLM inference, and save both messages via sp_save_session_message."""
    session_rows = call_sp("sp_get_session_for_chat", (session_id, current_user.id))
    if not session_rows:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat session not found",
        )

    session = session_rows[0]

    # Save user message first
    user_msg_rows = call_sp(
        "sp_save_session_message",
        (session_id, "user", payload.message_text, None),
    )
    user_message_id = user_msg_rows[0]["message_id"] if user_msg_rows else 0

    # Generate AI reply + grammar feedback
    ai_reply, grammar_feedback = await generate_chat_reply(
        persona_prompt=session["system_prompt"],
        dialect=session["dialect"],
        topic_title=session["topic_title"],
        user_message=payload.message_text,
    )

    # Save AI message
    ai_msg_rows = call_sp(
        "sp_save_session_message",
        (session_id, "ai", ai_reply, grammar_feedback),
    )
    ai_message_id = ai_msg_rows[0]["message_id"] if ai_msg_rows else 0

    return ChatMessageResponse(
        user_message_id=user_message_id,
        ai_message_id=ai_message_id,
        ai_reply=ai_reply,
        grammar_feedback=grammar_feedback,
        dialect=session["dialect"],
    )
