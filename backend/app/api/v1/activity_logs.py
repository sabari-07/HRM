from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.auth import get_current_user
from app.core.database import get_db
from app.models.activity import ActivityLog
from app.models.user import OrgMembership, User


router = APIRouter(prefix="/activity-logs", tags=["activity-logs"])


def _ensure_org_membership(db: Session, user_id: int, org_id: int) -> None:
    membership = (
        db.query(OrgMembership)
        .filter(OrgMembership.user_id == user_id, OrgMembership.org_id == org_id)
        .first()
    )
    if not membership:
        raise PermissionError


@router.get("/")
def list_activity_logs(
    org_id: int = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[dict]:
    _ensure_org_membership(db, current_user.id, org_id)
    logs = (
        db.query(ActivityLog)
        .filter(ActivityLog.org_id == org_id)
        .order_by(ActivityLog.created_at.desc())
        .limit(100)
        .all()
    )
    return [
        {
            "id": log.id,
            "action": log.action,
            "author_id": log.author_id,
            "log_type": log.log_type,
            "details": log.details,
            "created_at": log.created_at,
        }
        for log in logs
    ]

