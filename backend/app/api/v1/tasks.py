"""
Tasks API - Complete MongoDB Version
"""
from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from bson import ObjectId

from app.core.auth import get_current_user
from app.core.mongodb import get_database
from app.schemas.tasks import TaskCreate, TaskRead, TaskUpdate

router = APIRouter(prefix="/tasks", tags=["tasks"])


@router.post("/", response_model=TaskRead)
def create_task(
    payload: TaskCreate,
    current_user = Depends(get_current_user),
) -> TaskRead:
    """Create a new task"""
    db = get_database()
    tasks_collection = db.tasks
    
    task_doc = {
        "org_id": payload.org_id or "default",
        "title": payload.title,
        "description": payload.description,
        "status": payload.status,
        "priority": payload.priority,
        "due_date": payload.due_date,
        "reminder_date": payload.reminder_date,
        "assignee_id": payload.assignee_id,
        "application_id": payload.application_id,
        "notify_assignee_email": payload.notify_assignee_email,
        "created_by_id": current_user.id if hasattr(current_user, 'id') else 1,
        "created_at": datetime.now(timezone.utc),
        "updated_at": datetime.now(timezone.utc)
    }
    
    result = tasks_collection.insert_one(task_doc)
    task_doc["id"] = str(result.inserted_id)
    
    return TaskRead(**task_doc)


@router.get("/", response_model=list[TaskRead])
def list_tasks(
    org_id: str = Query("default"),
    status: Optional[str] = None,
    priority: Optional[str] = None,
    current_user = Depends(get_current_user),
) -> list[TaskRead]:
    """List all tasks with optional filters"""
    db = get_database()
    tasks_collection = db.tasks
    
    query = {"org_id": org_id}
    if status:
        query["status"] = status
    if priority:
        query["priority"] = priority
    
    tasks = list(tasks_collection.find(query).sort("created_at", -1))
    
    result = []
    for task in tasks:
        task["id"] = str(task["_id"])
        result.append(TaskRead(**task))
    
    return result


@router.get("/{task_id}", response_model=TaskRead)
def get_task(
    task_id: str,
    org_id: str = Query("default"),
    current_user = Depends(get_current_user),
) -> TaskRead:
    """Get a specific task by ID"""
    db = get_database()
    tasks_collection = db.tasks
    
    try:
        task = tasks_collection.find_one({"_id": ObjectId(task_id), "org_id": org_id})
    except:
        task = tasks_collection.find_one({"id": task_id, "org_id": org_id})
    
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    task["id"] = str(task["_id"])
    return TaskRead(**task)


@router.patch("/{task_id}", response_model=TaskRead)
def update_task(
    task_id: str,
    payload: TaskUpdate,
    org_id: str = Query("default"),
    current_user = Depends(get_current_user),
) -> TaskRead:
    """Update a task"""
    db = get_database()
    tasks_collection = db.tasks
    
    try:
        task = tasks_collection.find_one({"_id": ObjectId(task_id), "org_id": org_id})
    except:
        task = tasks_collection.find_one({"id": task_id, "org_id": org_id})
    
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    update_data = payload.model_dump(exclude_unset=True)
    update_data["updated_at"] = datetime.now(timezone.utc)
    
    tasks_collection.update_one(
        {"_id": task["_id"]},
        {"$set": update_data}
    )
    
    updated_task = tasks_collection.find_one({"_id": task["_id"]})
    updated_task["id"] = str(updated_task["_id"])
    
    return TaskRead(**updated_task)


@router.delete("/{task_id}")
def delete_task(
    task_id: str,
    org_id: str = Query("default"),
    current_user = Depends(get_current_user),
) -> dict:
    """Delete a task"""
    db = get_database()
    tasks_collection = db.tasks
    
    try:
        result = tasks_collection.delete_one({"_id": ObjectId(task_id), "org_id": org_id})
    except:
        result = tasks_collection.delete_one({"id": task_id, "org_id": org_id})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")
    
    return {"message": "Task deleted successfully"}
