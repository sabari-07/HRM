"""
Career Page API - MongoDB Version
Public endpoints for job listings and applications
"""
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from bson import ObjectId

from app.core.mongodb import get_database
from app.schemas.jobs import ApplicationCreate, ApplicationRead, JobRead


router = APIRouter(prefix="/career", tags=["career"])


@router.get("/jobs", response_model=list[JobRead])
def list_public_jobs(org_slug: str | None = None) -> list[JobRead]:
    """List all published/open jobs"""
    db = get_database()
    jobs_collection = db.jobs
    
    # Find all open jobs
    jobs = list(jobs_collection.find({"status": "open"}))
    
    # Convert to response model
    result = []
    for job in jobs:
        job["id"] = str(job["_id"])
        job["org_id"] = job.get("org_id", "default")
        result.append(JobRead(**job))
    
    return result


@router.get("/jobs/{job_id}", response_model=JobRead)
def get_public_job(job_id: str) -> JobRead:
    """Get a specific job by ID"""
    db = get_database()
    jobs_collection = db.jobs
    
    try:
        job = jobs_collection.find_one({"_id": ObjectId(job_id), "status": "open"})
    except:
        # If not a valid ObjectId, try as string
        job = jobs_collection.find_one({"id": job_id, "status": "open"})
    
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    job["id"] = str(job["_id"])
    job["org_id"] = job.get("org_id", "default")
    return JobRead(**job)


@router.post("/jobs/{job_id}/apply", response_model=ApplicationRead)
def public_apply(job_id: str, payload: ApplicationCreate) -> ApplicationRead:
    """Apply for a job"""
    db = get_database()
    jobs_collection = db.jobs
    candidates_collection = db.candidates
    applications_collection = db.applications
    
    # Find job
    try:
        job = jobs_collection.find_one({"_id": ObjectId(job_id), "status": "open"})
    except:
        job = jobs_collection.find_one({"id": job_id, "status": "open"})
    
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    org_id = job.get("org_id", "default")
    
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
            "source": payload.candidate.source or "Career Site",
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
        "current_stage": None,
        "source": payload.candidate.source or "Career Site",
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

