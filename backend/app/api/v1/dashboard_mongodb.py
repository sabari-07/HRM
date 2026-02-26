"""
Dashboard API - MongoDB Version
"""
from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, Query
from app.core.auth import get_current_user
from app.core.mongodb import get_database
from app.schemas.dashboard import (
    DashboardSummary,
    MetricComparison,
    TaskSummaryItem,
)

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/summary", response_model=DashboardSummary)
def get_summary(
    org_id: str = Query("default"),
    current_user = Depends(get_current_user),
) -> DashboardSummary:
    """Get dashboard summary metrics"""
    db = get_database()
    jobs_collection = db.jobs
    applications_collection = db.applications
    
    # Calculate current month and previous month dates
    now = datetime.now(timezone.utc)
    current_month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    
    # Previous month
    if current_month_start.month == 1:
        previous_month_start = current_month_start.replace(year=current_month_start.year - 1, month=12)
    else:
        previous_month_start = current_month_start.replace(month=current_month_start.month - 1)
    
    # Active Jobs (status = "open")
    current_active_jobs = jobs_collection.count_documents({
        "org_id": org_id,
        "status": "open"
    })
    previous_active_jobs = jobs_collection.count_documents({
        "org_id": org_id,
        "status": "open",
        "created_at": {"$lt": current_month_start}
    })
    
    # New Applications (this month vs last month)
    current_applications = applications_collection.count_documents({
        "org_id": org_id,
        "applied_at": {"$gte": current_month_start}
    })
    previous_applications = applications_collection.count_documents({
        "org_id": org_id,
        "applied_at": {
            "$gte": previous_month_start,
            "$lt": current_month_start
        }
    })
    
    # Interviews Held (status = "interview" or similar)
    current_interviews = applications_collection.count_documents({
        "org_id": org_id,
        "status": {"$in": ["interview", "interviewed"]},
        "applied_at": {"$gte": current_month_start}
    })
    previous_interviews = applications_collection.count_documents({
        "org_id": org_id,
        "status": {"$in": ["interview", "interviewed"]},
        "applied_at": {
            "$gte": previous_month_start,
            "$lt": current_month_start
        }
    })
    
    # Offers Provided (status = "offered")
    current_offers = applications_collection.count_documents({
        "org_id": org_id,
        "status": "offered",
        "applied_at": {"$gte": current_month_start}
    })
    previous_offers = applications_collection.count_documents({
        "org_id": org_id,
        "status": "offered",
        "applied_at": {
            "$gte": previous_month_start,
            "$lt": current_month_start
        }
    })
    
    # Candidates Hired (status = "hired")
    current_hired = applications_collection.count_documents({
        "org_id": org_id,
        "status": "hired",
        "applied_at": {"$gte": current_month_start}
    })
    previous_hired = applications_collection.count_documents({
        "org_id": org_id,
        "status": "hired",
        "applied_at": {
            "$gte": previous_month_start,
            "$lt": current_month_start
        }
    })
    
    def calculate_percentage_change(current: int, previous: int) -> float:
        if previous == 0:
            return 100.0 if current > 0 else 0.0
        return ((current - previous) / previous) * 100.0
    
    return DashboardSummary(
        active_jobs=MetricComparison(
            current=current_active_jobs,
            previous=previous_active_jobs,
            percentage_change=calculate_percentage_change(current_active_jobs, previous_active_jobs)
        ),
        new_applications=MetricComparison(
            current=current_applications,
            previous=previous_applications,
            percentage_change=calculate_percentage_change(current_applications, previous_applications)
        ),
        interviews_held=MetricComparison(
            current=current_interviews,
            previous=previous_interviews,
            percentage_change=calculate_percentage_change(current_interviews, previous_interviews)
        ),
        offers_provided=MetricComparison(
            current=current_offers,
            previous=previous_offers,
            percentage_change=calculate_percentage_change(current_offers, previous_offers)
        ),
        candidates_hired=MetricComparison(
            current=current_hired,
            previous=previous_hired,
            percentage_change=calculate_percentage_change(current_hired, previous_hired)
        ),
    )


@router.get("/tasks", response_model=list[TaskSummaryItem])
def get_tasks_summary(
    org_id: str = Query("default"),
    current_user = Depends(get_current_user),
) -> list[TaskSummaryItem]:
    """Get tasks summary for dashboard"""
    db = get_database()
    tasks_collection = db.tasks
    
    # Get recent tasks
    tasks = list(tasks_collection.find({
        "org_id": org_id
    }).sort("created_at", -1).limit(10))
    
    result = []
    for task in tasks:
        result.append(TaskSummaryItem(
            id=str(task["_id"]),
            title=task.get("title", ""),
            status=task.get("status", "pending"),
            due_date=task.get("due_date")
        ))
    
    return result
