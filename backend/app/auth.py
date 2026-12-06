"""Firebase Admin SDK authentication middleware and RBAC dependencies."""

import os
from typing import Any, Dict, Optional
from fastapi import Depends, HTTPException, Request, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
import firebase_admin
from firebase_admin import auth as firebase_auth, credentials

from app.config import get_settings
from app.database import call_sp
from app.schemas import UserProfile

settings = get_settings()
security = HTTPBearer(auto_error=False)

_firebase_initialized = False


def init_firebase() -> None:
    """Initialize Firebase Admin SDK once if credentials file exists."""
    global _firebase_initialized
    if _firebase_initialized or firebase_admin._apps:
        _firebase_initialized = True
        return

    cred_path = settings.FIREBASE_CREDENTIALS_PATH
    if cred_path and os.path.exists(cred_path):
        cred = credentials.Certificate(cred_path)
        firebase_admin.initialize_app(cred)
        _firebase_initialized = True


def _verify_firebase_token(token: str) -> Dict[str, Any]:
    """Verify Firebase ID token and return decoded claims."""
    init_firebase()
    if not firebase_admin._apps:
        if settings.FIREBASE_DEV_MODE:
            # Local dev fallback when no service account JSON is mounted
            if token == "dev-admin-token":
                return {
                    "uid": "dev-admin-uid",
                    "email": settings.SUPER_ADMIN_EMAIL,
                    "name": "Teguh Prasetyo",
                    "picture": "",
                }
            if token.startswith("dev-user:"):
                email = token.split(":", 1)[1].strip()
                return {
                    "uid": f"dev-uid-{email}",
                    "email": email,
                    "name": email.split("@")[0],
                    "picture": "",
                }
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Firebase Admin SDK is not configured",
        )

    try:
        return firebase_auth.verify_id_token(token)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired Firebase ID token",
        ) from exc


def log_audit(
    user_email: Optional[str],
    request: Optional[Request],
    action: str,
    details: str = "",
) -> None:
    """Record an audit trail entry via sp_log_audit."""
    ip_address = request.client.host if request and request.client else "unknown"
    try:
        call_sp("sp_log_audit", (user_email, ip_address, action, details))
    except Exception:
        # Audit logging should not crash the primary request if DB logging fails
        pass


def get_current_user(
    request: Request,
    creds: Optional[HTTPAuthorizationCredentials] = Depends(security),
) -> UserProfile:
    """Verify Bearer token, sync user via sp_sync_google_user, and return UserProfile."""
    if not creds or not creds.credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing Authorization Bearer token",
        )

    claims = _verify_firebase_token(creds.credentials)
    uid = claims.get("uid") or claims.get("sub")
    email = claims.get("email")
    if not uid or not email:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token missing required uid or email claims",
        )

    display_name = claims.get("name") or email.split("@")[0]
    avatar_url = claims.get("picture") or ""

    rows = call_sp("sp_sync_google_user", (uid, email, display_name, avatar_url))
    if not rows:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to synchronize user profile",
        )

    return UserProfile(**rows[0])


def require_super_admin(
    request: Request,
    current_user: UserProfile = Depends(get_current_user),
) -> UserProfile:
    """Strictly restrict access to super_admin (teguhe@gmail.com)."""
    if (
        current_user.email.lower() != settings.SUPER_ADMIN_EMAIL.lower()
        or current_user.role != "super_admin"
    ):
        log_audit(
            current_user.email,
            request,
            "UNAUTHORIZED_ADMIN_ACCESS",
            f"Blocked access attempt to {request.url.path}",
        )
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Forbidden: Super Admin access required",
        )
    return current_user
