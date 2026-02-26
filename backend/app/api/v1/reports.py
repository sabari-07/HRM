from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.auth import get_current_user
from app.core.database import get_db
from app.models.job import Application, Job, JobStatusEnum
from app.models.user import OrgMembership, User


router = APIRouter(prefix="/reports", tags=["reports"])


def _ensure_org_membership(db: Session, user_id: int, org_id: int) -> None:
    membership = (
        db.query(OrgMembership)
        .filter(OrgMembership.user_id == user_id, OrgMembership.org_id == org_id)
        .first()
    )
    if not membership:
        raise HTTPException(status_code=403, detail="User is not a member of this organization")


@router.get("/jobs")
def job_reports(
    org_id: int = Query(...),
    start_date: datetime | None = Query(None),
    end_date: datetime | None = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> dict:
    _ensure_org_membership(db, current_user.id, org_id)

    if start_date is None:
        start_date = datetime.now(timezone.utc) - timedelta(days=30)
    if end_date is None:
        end_date = datetime.now(timezone.utc)

    jobs_query = db.query(Job).filter(Job.org_id == org_id)
    active_jobs = jobs_query.filter(Job.status == JobStatusEnum.open).count()
    jobs_posted = jobs_query.filter(Job.created_at.between(start_date, end_date)).count()

    apps_query = db.query(Application).filter(
        Application.org_id == org_id, Application.applied_at.between(start_date, end_date)
    )
    total_apps = apps_query.count()
    hired = apps_query.filter(Application.status == "hired").count()

    return {
        "cards": {
            "jobs_posted": jobs_posted,
            "active_jobs": active_jobs,
            "applications": total_apps,
            "jobs_filled": hired,
        },
        "meta": {
            "start_date": start_date,
            "end_date": end_date,
        },
    }


@router.get("/recruiters")
def recruiter_analytics(
    org_id: int = Query(...),
    start_date: datetime | None = Query(None),
    end_date: datetime | None = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> dict:
    _ensure_org_membership(db, current_user.id, org_id)

    if start_date is None:
        start_date = datetime.now(timezone.utc) - timedelta(days=30)
    if end_date is None:
        end_date = datetime.now(timezone.utc)

    # Placeholder implementation: aggregate counts per job only.
    rows = (
        db.query(
            Job.id.label("job_id"),
            Job.posting_title.label("job_title"),
            func.count(Application.id).label("applications"),
        )
        .outerjoin(Application, Application.job_id == Job.id)
        .filter(Job.org_id == org_id, Job.created_at.between(start_date, end_date))
        .group_by(Job.id)
        .all()
    )

    data = [
        {
            "job_id": r.job_id,
            "job_title": r.job_title,
            "applications": r.applications,
        }
        for r in rows
    ]
    return {"rows": data, "meta": {"start_date": start_date, "end_date": end_date}}

