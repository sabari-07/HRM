"""Candidate management endpoints"""
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.core.auth import get_current_user
from app.core.database import get_db
from app.models.activity import ActivityLog
from app.models.job import Application, Candidate
from app.models.user import OrgMembership, User
from app.schemas.jobs import CandidateCreate, CandidateRead


router = APIRouter(prefix="/candidates", tags=["candidates"])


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


@router.get("/", response_model=list[CandidateRead])
def list_candidates(
    org_id: int = Query(...),
    search: Optional[str] = Query(None),
    source: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[CandidateRead]:
    """List all candidates in organization"""
    _ensure_org_membership(db, current_user.id, org_id)
    
    query = db.query(Candidate).filter(Candidate.org_id == org_id)
    
    if search:
        query = query.filter(
            or_(
                Candidate.name.ilike(f"%{search}%"),
                Candidate.email.ilike(f"%{search}%")
            )
        )
    
    if source:
        query = query.filter(Candidate.source == source)
    
    candidates = query.order_by(Candidate.created_at.desc()).all()
    return [CandidateRead.from_orm(c) for c in candidates]


@router.get("/{candidate_id}", response_model=CandidateRead)
def get_candidate(
    candidate_id: int,
    org_id: int = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> CandidateRead:
    """Get candidate details"""
    _ensure_org_membership(db, current_user.id, org_id)
    
    candidate = db.query(Candidate).filter(
        Candidate.id == candidate_id,
        Candidate.org_id == org_id
    ).first()
    
    if not candidate:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Candidate not found")
    
    return CandidateRead.from_orm(candidate)


@router.post("/", response_model=CandidateRead)
def create_candidate(
    payload: CandidateCreate,
    org_id: int = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> CandidateRead:
    """Create a new candidate"""
    _ensure_org_membership(db, current_user.id, org_id)
    
    # Check if candidate already exists
    existing = db.query(Candidate).filter(
        Candidate.org_id == org_id,
        Candidate.email == payload.email
    ).first()
    
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Candidate with this email already exists"
        )
    
    candidate = Candidate(
        org_id=org_id,
        name=payload.name,
        email=payload.email,
        phone=payload.phone,
        gender=payload.gender,
        source=payload.source or "Direct Entry",
        resume_url=payload.resume_url,
    )
    
    db.add(candidate)
    db.add(ActivityLog(
        org_id=org_id,
        action="candidate_created",
        author_id=current_user.id,
        log_type="user",
        details=candidate.name,
    ))
    db.commit()
    db.refresh(candidate)
    
    return CandidateRead.from_orm(candidate)


@router.patch("/{candidate_id}", response_model=CandidateRead)
def update_candidate(
    candidate_id: int,
    payload: CandidateCreate,
    org_id: int = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> CandidateRead:
    """Update candidate details"""
    _ensure_org_membership(db, current_user.id, org_id)
    
    candidate = db.query(Candidate).filter(
        Candidate.id == candidate_id,
        Candidate.org_id == org_id
    ).first()
    
    if not candidate:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Candidate not found")
    
    # Update fields
    candidate.name = payload.name
    candidate.email = payload.email
    candidate.phone = payload.phone
    candidate.gender = payload.gender
    candidate.source = payload.source or candidate.source
    candidate.resume_url = payload.resume_url or candidate.resume_url
    
    db.add(candidate)
    db.commit()
    db.refresh(candidate)
    
    return CandidateRead.from_orm(candidate)


@router.delete("/{candidate_id}")
def delete_candidate(
    candidate_id: int,
    org_id: int = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> dict:
    """Delete a candidate"""
    _ensure_org_membership(db, current_user.id, org_id)
    
    candidate = db.query(Candidate).filter(
        Candidate.id == candidate_id,
        Candidate.org_id == org_id
    ).first()
    
    if not candidate:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Candidate not found")
    
    candidate_name = candidate.name
    db.delete(candidate)
    db.add(ActivityLog(
        org_id=org_id,
        action="candidate_deleted",
        author_id=current_user.id,
        log_type="user",
        details=candidate_name,
    ))
    db.commit()
    
    return {"message": "Candidate deleted successfully"}


@router.get("/{candidate_id}/applications")
def get_candidate_applications(
    candidate_id: int,
    org_id: int = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[dict]:
    """Get all applications for a candidate"""
    _ensure_org_membership(db, current_user.id, org_id)
    
    applications = db.query(Application).filter(
        Application.candidate_id == candidate_id,
        Application.org_id == org_id
    ).all()
    
    return [
        {
            "id": app.id,
            "job_id": app.job_id,
            "status": app.status,
            "current_stage": app.current_stage,
            "applied_at": app.applied_at,
            "source": app.source,
        }
        for app in applications
    ]
