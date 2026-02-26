"""Extended job management endpoints"""
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status, UploadFile, File
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from sqlalchemy import func, or_
import io
import csv
from datetime import datetime

from app.core.auth import get_current_user
from app.core.database import get_db
from app.core.storage import FileStorage
from app.models.activity import ActivityLog
from app.models.job import Application, Candidate, Job, JobStatusEnum
from app.models.user import OrgMembership, User
from app.schemas.jobs import (
    CandidateCreate,
    CandidateRead,
    JobUpdate,
)


router = APIRouter(prefix="/jobs", tags=["jobs-extended"])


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


@router.patch("/{job_id}")
def update_job(
    job_id: int,
    payload: JobUpdate,
    org_id: int = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> dict:
    """Update job details"""
    _ensure_org_membership(db, current_user.id, org_id)
    
    job = db.query(Job).filter(Job.id == job_id, Job.org_id == org_id).first()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
    
    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        if field == "skills" and value is not None:
            value = ",".join(value)
        if field == "status" and value is not None:
            value = JobStatusEnum(value)
        setattr(job, field, value)
    
    db.add(job)
    db.add(ActivityLog(
        org_id=org_id,
        action="job_updated",
        author_id=current_user.id,
        log_type="user",
        details=job.posting_title,
    ))
    db.commit()
    db.refresh(job)
    
    return {"message": "Job updated successfully", "job_id": job.id}


@router.delete("/{job_id}")
def delete_job(
    job_id: int,
    org_id: int = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> dict:
    """Delete a job"""
    _ensure_org_membership(db, current_user.id, org_id)
    
    job = db.query(Job).filter(Job.id == job_id, Job.org_id == org_id).first()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
    
    job_title = job.posting_title
    db.delete(job)
    db.add(ActivityLog(
        org_id=org_id,
        action="job_deleted",
        author_id=current_user.id,
        log_type="user",
        details=job_title,
    ))
    db.commit()
    
    return {"message": "Job deleted successfully"}


@router.post("/{job_id}/clone")
def clone_job(
    job_id: int,
    org_id: int = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> dict:
    """Clone an existing job"""
    _ensure_org_membership(db, current_user.id, org_id)
    
    original_job = db.query(Job).filter(Job.id == job_id, Job.org_id == org_id).first()
    if not original_job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
    
    # Create new job with same details
    new_job = Job(
        org_id=original_job.org_id,
        posting_title=f"{original_job.posting_title} (Copy)",
        job_title=original_job.job_title,
        department=original_job.department,
        number_of_vacancies=original_job.number_of_vacancies,
        industry=original_job.industry,
        job_type=original_job.job_type,
        target_hire_date=original_job.target_hire_date,
        work_mode=original_job.work_mode,
        address=original_job.address,
        city=original_job.city,
        country=original_job.country,
        state_province=original_job.state_province,
        postal_code=original_job.postal_code,
        salary_min=original_job.salary_min,
        salary_max=original_job.salary_max,
        salary_type=original_job.salary_type,
        currency=original_job.currency,
        skills=original_job.skills,
        description=original_job.description,
        status=JobStatusEnum.draft,
        urgent=original_job.urgent,
    )
    
    db.add(new_job)
    db.add(ActivityLog(
        org_id=org_id,
        action="job_cloned",
        author_id=current_user.id,
        log_type="user",
        details=f"Cloned from {original_job.posting_title}",
    ))
    db.commit()
    db.refresh(new_job)
    
    return {"message": "Job cloned successfully", "job_id": new_job.id}


@router.post("/{job_id}/unpublish")
def unpublish_job(
    job_id: int,
    org_id: int = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> dict:
    """Unpublish a job"""
    _ensure_org_membership(db, current_user.id, org_id)
    
    job = db.query(Job).filter(Job.id == job_id, Job.org_id == org_id).first()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
    
    job.status = JobStatusEnum.on_hold
    db.add(job)
    db.commit()
    
    return {"message": "Job unpublished successfully"}


@router.get("/export")
def export_jobs(
    org_id: int = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> StreamingResponse:
    """Export jobs to CSV"""
    _ensure_org_membership(db, current_user.id, org_id)
    
    jobs = db.query(Job).filter(Job.org_id == org_id).all()
    
    # Create CSV in memory
    output = io.StringIO()
    writer = csv.writer(output)
    
    # Write header
    writer.writerow([
        "ID", "Posting Title", "Job Title", "Department", "Status",
        "Vacancies", "Job Type", "Location", "Created At"
    ])
    
    # Write data
    for job in jobs:
        writer.writerow([
            job.id,
            job.posting_title,
            job.job_title,
            job.department,
            job.status.value,
            job.number_of_vacancies,
            job.job_type,
            f"{job.city}, {job.country}",
            job.created_at.strftime("%Y-%m-%d %H:%M:%S"),
        ])
    
    output.seek(0)
    
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=jobs_{datetime.now().strftime('%Y%m%d')}.csv"}
    )


# Candidate Management Endpoints

@router.get("/{job_id}/candidates")
def list_candidates(
    job_id: int,
    org_id: int = Query(...),
    source: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[dict]:
    """List candidates for a job with filters"""
    _ensure_org_membership(db, current_user.id, org_id)
    
    query = (
        db.query(Candidate, Application)
        .join(Application, Application.candidate_id == Candidate.id)
        .filter(Application.job_id == job_id, Application.org_id == org_id)
    )
    
    if source:
        query = query.filter(Candidate.source == source)
    if status:
        query = query.filter(Application.status == status)
    
    results = query.order_by(Application.applied_at.desc()).all()
    
    return [
        {
            "id": candidate.id,
            "name": candidate.name,
            "email": candidate.email,
            "phone": candidate.phone,
            "gender": candidate.gender,
            "source": candidate.source,
            "resume_url": candidate.resume_url,
            "resume_score": candidate.resume_score,
            "application_id": application.id,
            "application_status": application.status,
            "current_stage": application.current_stage,
            "applied_at": application.applied_at,
        }
        for candidate, application in results
    ]


@router.post("/{job_id}/candidates/bulk")
async def bulk_add_candidates(
    job_id: int,
    org_id: int = Query(...),
    files: list[UploadFile] = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> dict:
    """Bulk upload candidate resumes"""
    _ensure_org_membership(db, current_user.id, org_id)
    
    job = db.query(Job).filter(Job.id == job_id, Job.org_id == org_id).first()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
    
    if len(files) > 50:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Maximum 50 files allowed")
    
    success_count = 0
    failed_count = 0
    results = []
    
    for file in files:
        try:
            # Save resume
            file_path = await FileStorage.save_file(file, "resumes", ["pdf", "doc", "docx"])
            
            # Extract name from filename (basic implementation)
            candidate_name = file.filename.rsplit(".", 1)[0].replace("_", " ").title()
            
            # Create candidate
            candidate = Candidate(
                org_id=org_id,
                name=candidate_name,
                email=f"{candidate_name.lower().replace(' ', '.')}@example.com",  # Placeholder
                source="Bulk Upload",
                resume_url=FileStorage.get_file_url(file_path),
            )
            db.add(candidate)
            db.flush()
            
            # Create application
            application = Application(
                org_id=org_id,
                candidate_id=candidate.id,
                job_id=job_id,
                status="applied",
                source="Bulk Upload",
            )
            db.add(application)
            
            success_count += 1
            results.append({"filename": file.filename, "status": "success", "candidate_id": candidate.id})
            
        except Exception as e:
            failed_count += 1
            results.append({"filename": file.filename, "status": "failed", "error": str(e)})
    
    db.add(ActivityLog(
        org_id=org_id,
        action="bulk_candidates_added",
        author_id=current_user.id,
        log_type="user",
        details=f"Added {success_count} candidates to {job.posting_title}",
    ))
    db.commit()
    
    return {
        "message": f"Processed {len(files)} files",
        "success": success_count,
        "failed": failed_count,
        "results": results,
    }


@router.get("/{job_id}/candidates/export")
def export_candidates(
    job_id: int,
    org_id: int = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> StreamingResponse:
    """Export candidates to CSV"""
    _ensure_org_membership(db, current_user.id, org_id)
    
    results = (
        db.query(Candidate, Application)
        .join(Application, Application.candidate_id == Candidate.id)
        .filter(Application.job_id == job_id, Application.org_id == org_id)
        .all()
    )
    
    # Create CSV
    output = io.StringIO()
    writer = csv.writer(output)
    
    writer.writerow([
        "Name", "Email", "Phone", "Gender", "Source",
        "Resume Score", "Status", "Stage", "Applied At"
    ])
    
    for candidate, application in results:
        writer.writerow([
            candidate.name,
            candidate.email,
            candidate.phone or "",
            candidate.gender or "",
            candidate.source or "",
            candidate.resume_score or "",
            application.status,
            application.current_stage or "",
            application.applied_at.strftime("%Y-%m-%d %H:%M:%S"),
        ])
    
    output.seek(0)
    
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=candidates_job_{job_id}_{datetime.now().strftime('%Y%m%d')}.csv"}
    )


@router.patch("/{job_id}/candidates/{candidate_id}")
def update_candidate_application(
    job_id: int,
    candidate_id: int,
    status: Optional[str] = Query(None),
    stage: Optional[str] = Query(None),
    org_id: int = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> dict:
    """Update candidate application status/stage"""
    _ensure_org_membership(db, current_user.id, org_id)
    
    application = (
        db.query(Application)
        .filter(
            Application.job_id == job_id,
            Application.candidate_id == candidate_id,
            Application.org_id == org_id
        )
        .first()
    )
    
    if not application:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found")
    
    if status:
        application.status = status
    if stage:
        application.current_stage = stage
    
    db.add(application)
    db.commit()
    
    return {"message": "Application updated successfully"}
