from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel


TaskStatus = Literal["todo", "in_progress", "review", "completed"]
TaskPriority = Literal["low", "medium", "high"]


class TaskBase(BaseModel):
    title: str
    description: Optional[str] = None
    status: TaskStatus = "todo"
    priority: TaskPriority = "medium"
    due_date: Optional[datetime] = None
    reminder_date: Optional[datetime] = None
    assignee_id: Optional[int] = None
    application_id: Optional[int] = None
    notify_assignee_email: bool = False


class TaskCreate(TaskBase):
    org_id: Optional[str] = "default"


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[TaskStatus] = None
    priority: Optional[TaskPriority] = None
    due_date: Optional[datetime] = None
    reminder_date: Optional[datetime] = None
    assignee_id: Optional[int] = None
    application_id: Optional[int] = None
    notify_assignee_email: Optional[bool] = None


class TaskRead(TaskBase):
    id: str
    org_id: str
    created_by_id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

