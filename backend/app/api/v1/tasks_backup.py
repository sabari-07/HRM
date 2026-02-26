from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import and_
from sqlalchemy.orm import Session

from app.core.auth import get_current_user
from app.core.database import get_db
from app.models.activity import ActivityLog
from app.models.task import Task, TaskStatusEnum
from app.models.user import OrgMembership, Organization, User
from app.schemas.tasks import TaskCreate, TaskRead, TaskUpdate


router = APIRouter(prefix="/tasks", tags=["tasks"])


def _ensure_org_membership(db: Session, user_id: int, org_id: int) -> None:
    membership = (
        db.query(OrgMembership)
        .filter(OrgMembership.user_id == user_id, OrgMembership.org_id == org_id)
        .first()
    )
    if not membership:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User is not a member of this organization",
        )


@router.post("/", response_model=TaskRead)
def create_task(
    payload: TaskCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> TaskRead:
    _ensure_org_membership(db, current_user.id, payload.org_id)

    task = Task(
        org_id=payload.org_id,
        title=payload.title,
        description=payload.description,
        status=TaskStatusEnum(payload.status),
        priority=payload.priority,
        due_date=payload.due_date,
        reminder_date=payload.reminder_date,
        assignee_id=payload.assignee_id,
        application_id=payload.application_id,
        notify_assignee_email=payload.notify_assignee_email,
        created_by_id=current_user.id,
    )
    db.add(task)
    db.add(
        ActivityLog(
            org_id=payload.org_id,
            action="task_created",
            author_id=current_user.id,
            log_type="user",
            details=task.title,
        )
    )
    db.commit()
    db.refresh(task)
    return TaskRead.from_orm(task)


@router.get("/", response_model=list[TaskRead])
def list_tasks(
    org_id: int = Query(...),
    status_filter: Optional[str] = Query(None, alias="status"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[TaskRead]:
    _ensure_org_membership(db, current_user.id, org_id)

    query = db.query(Task).filter(Task.org_id == org_id)
    if status_filter:
        try:
            query = query.filter(Task.status == TaskStatusEnum(status_filter))
        except ValueError:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid status")

    tasks = query.order_by(Task.created_at.desc()).all()
    return [TaskRead.from_orm(t) for t in tasks]


@router.get("/{task_id}", response_model=TaskRead)
def get_task(
    task_id: int,
    org_id: int = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> TaskRead:
    _ensure_org_membership(db, current_user.id, org_id)

    task = db.query(Task).filter(and_(Task.id == task_id, Task.org_id == org_id)).first()
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")
    return TaskRead.from_orm(task)


@router.patch("/{task_id}", response_model=TaskRead)
def update_task(
    task_id: int,
    payload: TaskUpdate,
    org_id: int = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> TaskRead:
    _ensure_org_membership(db, current_user.id, org_id)

    task = db.query(Task).filter(and_(Task.id == task_id, Task.org_id == org_id)).first()
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")

    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        if field == "status" and value is not None:
            value = TaskStatusEnum(value)
        setattr(task, field, value)
    db.add(task)
    db.commit()
    db.refresh(task)
    return TaskRead.from_orm(task)


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(
    task_id: int,
    org_id: int = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> None:
    _ensure_org_membership(db, current_user.id, org_id)

    task = db.query(Task).filter(and_(Task.id == task_id, Task.org_id == org_id)).first()
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")

    db.delete(task)
    db.commit()

