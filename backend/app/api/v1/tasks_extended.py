"""Extended task management endpoints"""
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, func
from datetime import datetime, timedelta, timezone

from app.core.auth import get_current_user
from app.core.database import get_db
from app.core.email import EmailService
from app.models.activity import ActivityLog
from app.models.task import Task, TaskStatusEnum
from app.models.user import OrgMembership, User
from app.schemas.tasks import TaskRead


router = APIRouter(prefix="/tasks", tags=["tasks-extended"])


def _ensure_org_membership(db: Session, user_id: int, org_id: int) -> None:
    membership = (
        db.query(OrgMembership)
        .filter(OrgMembership.user_id == user_id, OrgMembership.org_id == org_id)
        .first()
    )
    if not membership:
        raise HTTPException(status_code=403, detail="User is not a member of this organization")


@router.get("/kanban")
def get_kanban_view(
    org_id: int = Query(...),
    assignee_filter: Optional[str] = Query(None),  # "me" or "assigned_by_me"
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> dict:
    """Get tasks organized by status for Kanban view"""
    _ensure_org_membership(db, current_user.id, org_id)
    
    query = db.query(Task).filter(Task.org_id == org_id)
    
    # Apply assignee filter
    if assignee_filter == "me":
        query = query.filter(Task.assignee_id == current_user.id)
    elif assignee_filter == "assigned_by_me":
        query = query.filter(Task.created_by_id == current_user.id)
    
    tasks = query.all()
    
    # Organize by status
    kanban = {
        "todo": [],
        "in_progress": [],
        "review": [],
        "completed": []
    }
    
    for task in tasks:
        task_data = {
            "id": task.id,
            "title": task.title,
            "description": task.description,
            "priority": task.priority.value,
            "due_date": task.due_date,
            "assignee_id": task.assignee_id,
            "application_id": task.application_id,
            "created_at": task.created_at,
        }
        
        status_key = task.status.value
        if status_key in kanban:
            kanban[status_key].append(task_data)
    
    return kanban


@router.get("/due-today")
def get_due_today(
    org_id: int = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[TaskRead]:
    """Get tasks due today"""
    _ensure_org_membership(db, current_user.id, org_id)
    
    today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    today_end = today_start + timedelta(days=1)
    
    tasks = (
        db.query(Task)
        .filter(
            Task.org_id == org_id,
            Task.due_date >= today_start,
            Task.due_date < today_end,
            Task.status != TaskStatusEnum.completed
        )
        .order_by(Task.due_date)
        .all()
    )
    
    return [TaskRead.from_orm(t) for t in tasks]


@router.get("/due-this-week")
def get_due_this_week(
    org_id: int = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[TaskRead]:
    """Get tasks due this week"""
    _ensure_org_membership(db, current_user.id, org_id)
    
    today = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    week_end = today + timedelta(days=7)
    
    tasks = (
        db.query(Task)
        .filter(
            Task.org_id == org_id,
            Task.due_date >= today,
            Task.due_date < week_end,
            Task.status != TaskStatusEnum.completed
        )
        .order_by(Task.due_date)
        .all()
    )
    
    return [TaskRead.from_orm(t) for t in tasks]


@router.get("/overdue")
def get_overdue_tasks(
    org_id: int = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[TaskRead]:
    """Get overdue tasks"""
    _ensure_org_membership(db, current_user.id, org_id)
    
    now = datetime.now(timezone.utc)
    
    tasks = (
        db.query(Task)
        .filter(
            Task.org_id == org_id,
            Task.due_date < now,
            Task.status != TaskStatusEnum.completed
        )
        .order_by(Task.due_date)
        .all()
    )
    
    return [TaskRead.from_orm(t) for t in tasks]


@router.get("/my-tasks")
def get_my_tasks(
    org_id: int = Query(...),
    status: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[TaskRead]:
    """Get tasks assigned to current user"""
    _ensure_org_membership(db, current_user.id, org_id)
    
    query = db.query(Task).filter(
        Task.org_id == org_id,
        Task.assignee_id == current_user.id
    )
    
    if status:
        try:
            query = query.filter(Task.status == TaskStatusEnum(status))
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid status")
    
    tasks = query.order_by(Task.due_date.nullsLast(), Task.created_at.desc()).all()
    return [TaskRead.from_orm(t) for t in tasks]


@router.get("/assigned-by-me")
def get_assigned_by_me(
    org_id: int = Query(...),
    status: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[TaskRead]:
    """Get tasks created/assigned by current user"""
    _ensure_org_membership(db, current_user.id, org_id)
    
    query = db.query(Task).filter(
        Task.org_id == org_id,
        Task.created_by_id == current_user.id
    )
    
    if status:
        try:
            query = query.filter(Task.status == TaskStatusEnum(status))
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid status")
    
    tasks = query.order_by(Task.due_date.nullsLast(), Task.created_at.desc()).all()
    return [TaskRead.from_orm(t) for t in tasks]


@router.post("/{task_id}/move")
def move_task_status(
    task_id: int,
    new_status: str,
    org_id: int = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> dict:
    """Move task to a different status (for Kanban drag-and-drop)"""
    _ensure_org_membership(db, current_user.id, org_id)
    
    task = db.query(Task).filter(
        Task.id == task_id,
        Task.org_id == org_id
    ).first()
    
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    try:
        task.status = TaskStatusEnum(new_status)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid status")
    
    db.add(task)
    db.add(ActivityLog(
        org_id=org_id,
        action="task_status_changed",
        author_id=current_user.id,
        log_type="user",
        details=f"{task.title} moved to {new_status}",
    ))
    db.commit()
    
    return {"message": "Task status updated", "new_status": new_status}


@router.get("/statistics")
def get_task_statistics(
    org_id: int = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> dict:
    """Get task statistics for the organization"""
    _ensure_org_membership(db, current_user.id, org_id)
    
    total = db.query(func.count(Task.id)).filter(Task.org_id == org_id).scalar()
    
    by_status = {}
    for status in TaskStatusEnum:
        count = db.query(func.count(Task.id)).filter(
            Task.org_id == org_id,
            Task.status == status
        ).scalar()
        by_status[status.value] = count
    
    by_priority = {}
    for priority in ["low", "medium", "high"]:
        count = db.query(func.count(Task.id)).filter(
            Task.org_id == org_id,
            Task.priority == priority
        ).scalar()
        by_priority[priority] = count
    
    now = datetime.now(timezone.utc)
    overdue = db.query(func.count(Task.id)).filter(
        Task.org_id == org_id,
        Task.due_date < now,
        Task.status != TaskStatusEnum.completed
    ).scalar()
    
    return {
        "total": total,
        "by_status": by_status,
        "by_priority": by_priority,
        "overdue": overdue,
    }
