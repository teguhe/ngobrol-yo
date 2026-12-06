"""Authentication & user synchronization router."""

from fastapi import APIRouter, Depends, Request

from app.auth import get_current_user, log_audit
from app.schemas import AuthSyncResponse, UserProfile

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/sync", response_model=AuthSyncResponse)
def sync_user(
    request: Request,
    current_user: UserProfile = Depends(get_current_user),
) -> AuthSyncResponse:
    """Verify Firebase token, sync user via sp_sync_google_user, and return profile."""
    log_audit(current_user.email, request, "USER_SYNC", f"role={current_user.role}")
    return AuthSyncResponse(
        user=current_user,
        is_super_admin=(current_user.role == "super_admin"),
    )
