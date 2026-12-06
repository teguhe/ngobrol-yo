"""Super Admin audit log router (strictly restricted to teguhe@gmail.com)."""

from typing import List
from fastapi import APIRouter, Depends, Query

from app.auth import require_super_admin
from app.database import call_sp
from app.schemas import AuditLogItem, UserProfile

router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/logs", response_model=List[AuditLogItem])
@router.get("/audit-logs", response_model=List[AuditLogItem])
def get_audit_logs(
    limit: int = Query(default=100, ge=1, le=500),
    _: UserProfile = Depends(require_super_admin),
) -> List[AuditLogItem]:
    """Return recent audit logs. Accessible ONLY by super_admin (teguhe@gmail.com)."""
    rows = call_sp("sp_get_audit_logs", (limit,))
    return [AuditLogItem(**row) for row in rows]
