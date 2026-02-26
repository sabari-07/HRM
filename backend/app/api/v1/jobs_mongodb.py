"""
Jobs API - Complete MongoDB Version
"""
from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from bson import ObjectId

from app.core.auth import get_current_user
from app.core.mongodb import get_database
from app.schemas.jobs import (
    ApplicationCreate,
    ApplicationRead,
    JobCreate,
    JobRead,
    JobUpdate,
)

router = APIRouter(prefix="/jobs", tags=["jobs"])


@router.post("/", response_model=JobRead)
def create_job(
    payload: JobCreate,
    current_user = Depends(get_current_user),
) -> JobRead:
    """Create a new job posting"""
    db = get_database()
    jobs_collection = db.jobs
    
    # Create job document
    job_doc = {
        "org_id": payload.org_id if hasattr(payload, 'org_id') else "default",
        "posting_title": payload.posting_title,
        "job_title": payload.job_title,
        "department": payload.department,
        "number_of_vacancies": payload.number_of_vacancies,
        "industry": payload.industry,
        "job_type": payload.job_type,
        "target_hire_date": payload.target_hire_date,
        "work_mode": payload.work_mode,
        "address": payload.address,
        "city": payload.city,
        "country": payload.country,
        "state_province": payload.state_province,
        "postal_code": payload.postal_code,
        "salary_min": payload.salary_min,
        "salary_max": payload.salary_max,
        "salary_type": payload.salary_type,
        "currency": payload.currency,
        "skills": ",".join(payload.skills) if payload.skills else None,
        "description": payload.description,
        "status": "draft",
        "urgent": payload.urgent,
        "created_at": datetime.now(timezone.utc),
        "updated_at": datetime.now(timezone.utc)
    }
    
    result = jobs_collection.insert_one(job_doc)
    job_doc["id"] = str(result.inserted_id)
    
    return JobRead(**job_doc)


@router.get("/", response_model=list[JobRead])
def list_jobs(
    org_id: str = Query("default"),
    current_user = Depends(get_current_user),
) -> list[JobRead]:
    """List all jobs for an organization"""
    db = get_database()
    jobs_collection = db.jobs
    applications_collection = db.applications
    
    jobs = list(jobs_collection.find({"org_id": org_id}).sort("created_at", -1))
    
    result = []
    for job in jobs:
        job["id"] = str(job["_id"])
        # Count applications for this job
        applications_count = applications_collection.count_documents({
            "job_id": job["_id"],
            "org_id": org_id
        })
        job_data = JobRead(**job)
        # Add applications_count as extra field
        job_dict = job_data.model_dump()
        job_dict["applications_count"] = applications_count
        result.append(job_dict)
    
    return result


@router.get("/{job_id}", response_model=JobRead)
def get_job(
    job_id: str,
    org_id: str = Query("default"),
    current_user = Depends(get_current_user),
) -> JobRead:
    """Get a specific job by ID"""
    db = get_database()
    jobs_collection = db.jobs
    
    try:
        job = jobs_collection.find_one({"_id": ObjectId(job_id), "org_id": org_id})
    except:
        job = jobs_collection.find_one({"id": job_id, "org_id": org_id})
    
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    job["id"] = str(job["_id"])
    return JobRead(**job)


@router.patch("/{job_id}", response_model=JobRead)
def update_job(
    job_id: str,
    payload: JobUpdate,
    org_id: str = Query("default"),
    current_user = Depends(get_current_user),
) -> JobRead:
    """Update a job"""
    db = get_database()
    jobs_collection = db.jobs
    
    # Find job
    try:
        job = jobs_collection.find_one({"_id": ObjectId(job_id), "org_id": org_id})
    except:
        job = jobs_collection.find_one({"id": job_id, "org_id": org_id})
    
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    # Update fields
    update_data = payload.model_dump(exclude_unset=True)
    if "skills" in update_data and update_data["skills"]:
        update_data["skills"] = ",".join(update_data["skills"])
    
    update_data["updated_at"] = datetime.now(timezone.utc)
    
    jobs_collection.update_one(
        {"_id": job["_id"]},
        {"$set": update_data}
    )
    
    # Get updated job
    updated_job = jobs_collection.find_one({"_id": job["_id"]})
    updated_job["id"] = str(updated_job["_id"])
    
    return JobRead(**updated_job)


@router.delete("/{job_id}")
def delete_job(
    job_id: str,
    org_id: str = Query("default"),
    current_user = Depends(get_current_user),
) -> dict:
    """Delete a job"""
    db = get_database()
    jobs_collection = db.jobs
    
    try:
        result = jobs_collection.delete_one({"_id": ObjectId(job_id), "org_id": org_id})
    except:
        result = jobs_collection.delete_one({"id": job_id, "org_id": org_id})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Job not found")
    
    return {"message": "Job deleted successfully"}


@router.post("/{job_id}/publish", response_model=JobRead)
def publish_job(
    job_id: str,
    org_id: str = Query("default"),
    current_user = Depends(get_current_user),
) -> JobRead:
    """Publish a job (make it visible on career page)"""
    db = get_database()
    jobs_collection = db.jobs
    
    try:
        job = jobs_collection.find_one({"_id": ObjectId(job_id), "org_id": org_id})
    except:
        job = jobs_collection.find_one({"id": job_id, "org_id": org_id})
    
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    jobs_collection.update_one(
        {"_id": job["_id"]},
        {"$set": {"status": "open", "updated_at": datetime.now(timezone.utc)}}
    )
    
    updated_job = jobs_collection.find_one({"_id": job["_id"]})
    updated_job["id"] = str(updated_job["_id"])
    
    return JobRead(**updated_job)


@router.post("/{job_id}/applications", response_model=ApplicationRead)
def add_application(
    job_id: str,
    payload: ApplicationCreate,
    org_id: str = Query("default"),
    current_user = Depends(get_current_user),
) -> ApplicationRead:
    """Add an application to a job"""
    db = get_database()
    jobs_collection = db.jobs
    candidates_collection = db.candidates
    applications_collection = db.applications
    
    # Find job
    try:
        job = jobs_collection.find_one({"_id": ObjectId(job_id), "org_id": org_id})
    except:
        job = jobs_collection.find_one({"id": job_id, "org_id": org_id})
    
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    # Check if candidate exists
    candidate = candidates_collection.find_one({
        "email": payload.candidate.email,
        "org_id": org_id
    })
    
    if not candidate:
        # Create new candidate
        candidate_doc = {
            "org_id": org_id,
            "name": payload.candidate.name,
            "email": payload.candidate.email,
            "phone": payload.candidate.phone,
            "gender": payload.candidate.gender,
            "source": payload.candidate.source,
            "resume_url": payload.candidate.resume_url,
            "created_at": datetime.now(timezone.utc)
        }
        result = candidates_collection.insert_one(candidate_doc)
        candidate_id = result.inserted_id
    else:
        candidate_id = candidate["_id"]
    
    # Create application
    application_doc = {
        "org_id": org_id,
        "candidate_id": candidate_id,
        "job_id": job["_id"],
        "status": "applied",
        "current_stage": "Sourced",  # Default stage
        "source": payload.candidate.source,
        "applied_at": datetime.now(timezone.utc),
        "created_at": datetime.now(timezone.utc)
    }
    
    result = applications_collection.insert_one(application_doc)
    
    return ApplicationRead(
        id=str(result.inserted_id),
        candidate_name=payload.candidate.name,
        candidate_email=payload.candidate.email,
        status="applied",
        applied_at=datetime.now(timezone.utc)
    )


@router.get("/{job_id}/applications", response_model=list[ApplicationRead])
def list_applications(
    job_id: str,
    org_id: str = Query("default"),
    current_user = Depends(get_current_user),
) -> list[ApplicationRead]:
    """List all applications for a job"""
    db = get_database()
    applications_collection = db.applications
    candidates_collection = db.candidates
    
    try:
        job_object_id = ObjectId(job_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid job ID")
    
    applications = list(applications_collection.find({
        "job_id": job_object_id,
        "org_id": org_id
    }).sort("applied_at", -1))
    
    result = []
    for app in applications:
        candidate = candidates_collection.find_one({"_id": app["candidate_id"]})
        if candidate:
            # Return full candidate data in ApplicationRead format
            result.append({
                "id": str(candidate["_id"]),
                "name": candidate["name"],
                "email": candidate["email"],
                "phone": candidate.get("phone"),
                "source": candidate.get("source"),
                "resume_url": candidate.get("resume_url"),
                "resume_score": candidate.get("resume_score"),
                "gender": candidate.get("gender"),
                "current_stage": app.get("current_stage", "Sourced"),  # Include stage
                "created_at": app["applied_at"].isoformat() if isinstance(app["applied_at"], datetime) else app["applied_at"],
                "status": app.get("status", "applied"),
                "applied_at": app["applied_at"].isoformat() if isinstance(app["applied_at"], datetime) else app["applied_at"]
            })
    
    return result


@router.patch("/{job_id}/applications/{candidate_id}/stage")
def update_application_stage(
    job_id: str,
    candidate_id: str,
    stage: str = Query(..., description="New stage for the candidate"),
    org_id: str = Query("default"),
    current_user = Depends(get_current_user),
) -> dict:
    """Update the stage of a candidate's application"""
    db = get_database()
    applications_collection = db.applications
    
    try:
        job_object_id = ObjectId(job_id)
        candidate_object_id = ObjectId(candidate_id)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid ID format: {str(e)}")
    
    # First, check if the application exists
    application = applications_collection.find_one({
        "job_id": job_object_id,
        "candidate_id": candidate_object_id,
        "org_id": org_id
    })
    
    if not application:
        # If not found, create a new application entry with the stage
        application_doc = {
            "org_id": org_id,
            "candidate_id": candidate_object_id,
            "job_id": job_object_id,
            "status": "applied",
            "current_stage": stage,
            "applied_at": datetime.now(timezone.utc),
            "created_at": datetime.now(timezone.utc),
            "updated_at": datetime.now(timezone.utc)
        }
        applications_collection.insert_one(application_doc)
        return {"message": "Application created with stage", "stage": stage}
    
    # Update existing application
    result = applications_collection.update_one(
        {"_id": application["_id"]},
        {
            "$set": {
                "current_stage": stage,
                "updated_at": datetime.now(timezone.utc)
            }
        }
    )
    
    return {"message": "Stage updated successfully", "stage": stage}
