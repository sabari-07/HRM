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
    CandidateRead,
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
    try:
        db = get_database()
        jobs_collection = db.jobs
        
        # Create job document
        job_doc = {
            "org_id": payload.org_id or "default",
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
            "skills": ",".join(payload.skills) if payload.skills else "",
            "description": payload.description,
            "status": "draft",
            "urgent": payload.urgent,
            "pipeline_id": payload.pipeline_id,
            "pipeline_stages": payload.pipeline_stages or ["Sourced", "Screening", "Interview", "Offered", "Hired", "Disqualified"],
            "created_at": datetime.now(timezone.utc),
            "updated_at": datetime.now(timezone.utc)
        }
        
        result = jobs_collection.insert_one(job_doc)
        job_doc["id"] = str(result.inserted_id)
        job_doc.pop("_id", None)  # Remove MongoDB _id field
        
        return JobRead(**job_doc)
    except Exception as e:
        print(f"Error creating job: {str(e)}")
        print(f"Payload: {payload}")
        raise HTTPException(status_code=500, detail=f"Failed to create job: {str(e)}")


@router.get("/")
def list_jobs(
    org_id: str = Query("default"),
    current_user = Depends(get_current_user),
):
    """List all jobs for an organization with applications count"""
    try:
        db = get_database()
        jobs_collection = db.jobs
        applications_collection = db.applications
        
        jobs = list(jobs_collection.find({"org_id": org_id}).sort("created_at", -1))
        
        result = []
        for job in jobs:
            job_id_obj = job["_id"]
            job["id"] = str(job_id_obj)
            
            # Count applications for this job
            applications_count = applications_collection.count_documents({
                "job_id": job_id_obj,
                "org_id": org_id
            })
            
            # Remove MongoDB internal fields
            job.pop("_id", None)
            job.pop("updated_at", None)
            
            # Add applications_count to the response
            job["applications_count"] = applications_count
            result.append(job)
        
        return result
    except Exception as e:
        print(f"Error listing jobs: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to list jobs: {str(e)}")


@router.get("/{job_id}", response_model=JobRead)
def get_job(
    job_id: str,
    org_id: str = Query("default"),
    current_user = Depends(get_current_user),
) -> JobRead:
    """Get a specific job by ID"""
    try:
        db = get_database()
        jobs_collection = db.jobs
        
        try:
            job = jobs_collection.find_one({"_id": ObjectId(job_id), "org_id": org_id})
        except:
            job = jobs_collection.find_one({"id": job_id, "org_id": org_id})
        
        if not job:
            raise HTTPException(status_code=404, detail="Job not found")
        
        job["id"] = str(job["_id"])
        job.pop("_id", None)
        job.pop("updated_at", None)
        
        return JobRead(**job)
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error getting job: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to get job: {str(e)}")


@router.patch("/{job_id}", response_model=JobRead)
def update_job(
    job_id: str,
    payload: JobUpdate,
    org_id: str = Query("default"),
    current_user = Depends(get_current_user),
) -> JobRead:
    """Update a job"""
    try:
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
        updated_job.pop("_id", None)
        updated_job.pop("updated_at", None)
        
        return JobRead(**updated_job)
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error updating job: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to update job: {str(e)}")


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
    try:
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
        updated_job.pop("_id", None)
        updated_job.pop("updated_at", None)
        
        return JobRead(**updated_job)
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error publishing job: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to publish job: {str(e)}")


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
    
    print(f"Adding candidate with email: {payload.candidate.email}, resume_url: {payload.candidate.resume_url}")
    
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
            "resume_score": None,
            "created_at": datetime.now(timezone.utc),
            "updated_at": datetime.now(timezone.utc)
        }
        print(f"Creating NEW candidate: {candidate_doc['name']} ({candidate_doc['email']})")
        result = candidates_collection.insert_one(candidate_doc)
        candidate_id = result.inserted_id
        candidate = candidate_doc
    else:
        candidate_id = candidate["_id"]
        print(f"Found EXISTING candidate: {candidate.get('name')} ({candidate.get('email')})")
        print(f"Existing resume: {candidate.get('resume_url')}")
        
        # Only update if new information is provided and different
        update_data = {}
        if payload.candidate.name and payload.candidate.name != candidate.get("name"):
            update_data["name"] = payload.candidate.name
        if payload.candidate.phone and payload.candidate.phone != candidate.get("phone"):
            update_data["phone"] = payload.candidate.phone
        if payload.candidate.gender and payload.candidate.gender != candidate.get("gender"):
            update_data["gender"] = payload.candidate.gender
        if payload.candidate.source and payload.candidate.source != candidate.get("source"):
            update_data["source"] = payload.candidate.source
        if payload.candidate.resume_url and payload.candidate.resume_url != candidate.get("resume_url"):
            update_data["resume_url"] = payload.candidate.resume_url
        
        if update_data:
            update_data["updated_at"] = datetime.now(timezone.utc)
            print(f"Updating candidate with: {update_data}")
            candidates_collection.update_one(
                {"_id": candidate_id},
                {"$set": update_data}
            )
            # Refresh candidate data
            candidate = candidates_collection.find_one({"_id": candidate_id})
        else:
            print("No updates needed for existing candidate")
    
    # Create application
    application_doc = {
        "org_id": org_id,
        "candidate_id": candidate_id,
        "job_id": job["_id"],
        "status": "applied",
        "current_stage": None,
        "source": payload.candidate.source,
        "applied_at": datetime.now(timezone.utc),
        "created_at": datetime.now(timezone.utc)
    }
    
    result = applications_collection.insert_one(application_doc)
    
    # Get the latest candidate data
    if not candidate:
        candidate = candidates_collection.find_one({"_id": candidate_id})
    
    return ApplicationRead(
        id=str(result.inserted_id),
        name=candidate.get("name", payload.candidate.name),
        email=candidate.get("email", payload.candidate.email),
        phone=candidate.get("phone", payload.candidate.phone),
        source=candidate.get("source", payload.candidate.source),
        resume_url=candidate.get("resume_url", payload.candidate.resume_url),
        resume_score=candidate.get("resume_score"),
        gender=candidate.get("gender", payload.candidate.gender),
        status="applied",
        created_at=datetime.now(timezone.utc).isoformat(),
        applied_at=datetime.now(timezone.utc).isoformat()
    )


@router.get("/{job_id}/applications")
def list_applications(
    job_id: str,
    org_id: str = Query("default"),
    current_user = Depends(get_current_user),
):
    """List all candidates/applications for a job with their stages"""
    try:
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
                # Merge candidate data with application stage
                candidate_data = {
                    "id": str(candidate["_id"]),
                    "name": candidate.get("name"),
                    "email": candidate.get("email"),
                    "phone": candidate.get("phone"),
                    "source": candidate.get("source"),
                    "resume_url": candidate.get("resume_url"),
                    "resume_score": candidate.get("resume_score"),
                    "gender": candidate.get("gender"),
                    "current_stage": app.get("current_stage", "Sourced"),  # Include stage from application
                    "created_at": app.get("applied_at", candidate.get("created_at")).isoformat() if isinstance(app.get("applied_at", candidate.get("created_at")), datetime) else str(app.get("applied_at", candidate.get("created_at")))
                }
                result.append(candidate_data)
        
        return result
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error listing applications: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to list applications: {str(e)}")



@router.patch("/{job_id}/applications/{candidate_id}/stage")
def update_application_stage(
    job_id: str,
    candidate_id: str,
    stage: str = Query(..., description="New stage for the candidate"),
    org_id: str = Query("default"),
    current_user = Depends(get_current_user),
) -> dict:
    """Update the stage of a candidate's application"""
    try:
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
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error updating stage: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to update stage: {str(e)}")
