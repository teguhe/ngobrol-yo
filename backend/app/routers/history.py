"""Session history and transcript router with IDOR protection."""

from typing import List
from fastapi import APIRouter, Depends, HTTPException, status

from app.auth import get_current_user
from app.database import call_sp, call_sp_multi
from app.schemas import (
    HistorySessionItem,
    SessionTranscriptResponse,
    TranscriptMessageItem,
    UserProfile,
)

router = APIRouter(prefix="/api/history", tags=["history"])


@router.get("", response_model=List[HistorySessionItem])
def get_user_history(
    current_user: UserProfile = Depends(get_current_user),
) -> List[HistorySessionItem]:
    """Return all chat sessions owned by the authenticated user."""
    rows = call_sp("sp_get_user_sessions", (current_user.id,))
    return [HistorySessionItem(**row) for row in rows]


@router.get("/{session_uuid}", response_model=SessionTranscriptResponse)
def get_session_transcript(
    session_uuid: str,
    current_user: UserProfile = Depends(get_current_user),
) -> SessionTranscriptResponse:
    """Return full transcript for a session, strictly scoped to current_user.id (IDOR-safe)."""
    result_sets = call_sp_multi("sp_get_session_transcript", (session_uuid, current_user.id))
    session_rows = result_sets[0] if len(result_sets) > 0 else []
    message_rows = result_sets[1] if len(result_sets) > 1 else []

    if not session_rows:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found",
        )

    session_data = session_rows[0]
    messages = [TranscriptMessageItem(**msg) for msg in message_rows]
    return SessionTranscriptResponse(**session_data, messages=messages)
