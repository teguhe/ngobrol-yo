"""Master data endpoints: personas and preset topics."""

from typing import List
from fastapi import APIRouter, Depends

from app.auth import get_current_user
from app.database import call_sp
from app.schemas import PersonaOut, TopicOut, UserProfile

router = APIRouter(prefix="/api", tags=["master"])

PRESET_TOPICS: List[TopicOut] = [
    TopicOut(
        id="job_interview",
        title="Job Interview",
        category="Career",
        description="Practice answering behavioral and role-specific interview questions.",
    ),
    TopicOut(
        id="coffee_order",
        title="Coffee Order",
        category="Daily Life",
        description="Order drinks, customize sizes, and make friendly small talk at a cafe.",
    ),
    TopicOut(
        id="travel_airport",
        title="Travel & Airport",
        category="Travel",
        description="Navigate check-in, customs, hotel reservations, and asking for directions.",
    ),
    TopicOut(
        id="daily_standup",
        title="Team Standup Meeting",
        category="Work",
        description="Share progress, blockers, and next steps clearly with your team.",
    ),
]


@router.get("/personas", response_model=List[PersonaOut])
def list_personas(
    _: UserProfile = Depends(get_current_user),
) -> List[PersonaOut]:
    """Return active AI personas from MariaDB via sp_get_personas."""
    rows = call_sp("sp_get_personas")
    return [PersonaOut(**row) for row in rows]


@router.get("/topics", response_model=List[TopicOut])
def list_topics(
    _: UserProfile = Depends(get_current_user),
) -> List[TopicOut]:
    """Return preset conversation topics."""
    return PRESET_TOPICS
