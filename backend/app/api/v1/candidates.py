"""
Candidates API - Complete MongoDB Version
"""
from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from bson import ObjectId

from app.core.auth import get_current_user
from app.core.mongodb import get_database
from app.schemas.jobs import CandidateCreate, CandidateRead

router = APIRouter(prefix="/candidates", tags=["candidates"])


@router.post("/", response_model=CandidateRead)
def create_candidate(
    payload: CandidateCreate,
    org_id: str = Query("default"),
    current_user = Depends(get_current_user),
) -> CandidateRead:
    """Create a new candidate"""
    try:
        db = get_database()
        candidates_collection = db.candidates
        
        # Check if candidate with email already exists
        existing = candidates_collection.find_one({
            "email": payload.email,
            "org_id": org_id
        })
        
        if existing:
            raise HTTPException(status_code=400, detail="Candidate with this email already exists")
        
        candidate_doc = {
            "org_id": org_id,
            "name": payload.name,
            "email": payload.email,
            "phone": payload.phone,
            "gender": payload.gender,
            "source": payload.source,
            "resume_url": payload.resume_url,
            "resume_score": None,
            "created_at": datetime.now(timezone.utc),
            "updated_at": datetime.now(timezone.utc)
        }
        
        result = candidates_collection.insert_one(candidate_doc)
        candidate_doc["id"] = str(result.inserted_id)
        candidate_doc.pop("_id", None)
        candidate_doc.pop("updated_at", None)
        
        return CandidateRead(**candidate_doc)
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error creating candidate: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to create candidate: {str(e)}")


@router.get("/", response_model=list[CandidateRead])
def list_candidates(
    org_id: str = Query("default"),
    source: Optional[str] = None,
    gender: Optional[str] = None,
    current_user = Depends(get_current_user),
) -> list[CandidateRead]:
    """List all candidates with optional filters"""
    try:
        db = get_database()
        candidates_collection = db.candidates
        
        query = {"org_id": org_id}
        if source:
            query["source"] = source
        if gender:
            query["gender"] = gender
        
        candidates = list(candidates_collection.find(query).sort("created_at", -1))
        
        result = []
        for candidate in candidates:
            candidate["id"] = str(candidate["_id"])
            candidate.pop("_id", None)
            candidate.pop("updated_at", None)
            result.append(CandidateRead(**candidate))
        
        return result
    except Exception as e:
        print(f"Error listing candidates: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to list candidates: {str(e)}")


@router.get("/{candidate_id}", response_model=CandidateRead)
def get_candidate(
    candidate_id: str,
    org_id: str = Query("default"),
    current_user = Depends(get_current_user),
) -> CandidateRead:
    """Get a specific candidate by ID"""
    try:
        db = get_database()
        candidates_collection = db.candidates
        
        try:
            candidate = candidates_collection.find_one({"_id": ObjectId(candidate_id), "org_id": org_id})
        except:
            candidate = candidates_collection.find_one({"id": candidate_id, "org_id": org_id})
        
        if not candidate:
            raise HTTPException(status_code=404, detail="Candidate not found")
        
        candidate["id"] = str(candidate["_id"])
        candidate.pop("_id", None)
        candidate.pop("updated_at", None)
        
        return CandidateRead(**candidate)
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error getting candidate: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to get candidate: {str(e)}")


@router.patch("/{candidate_id}", response_model=CandidateRead)
def update_candidate(
    candidate_id: str,
    name: Optional[str] = None,
    phone: Optional[str] = None,
    gender: Optional[str] = None,
    source: Optional[str] = None,
    resume_url: Optional[str] = None,
    org_id: str = Query("default"),
    current_user = Depends(get_current_user),
) -> CandidateRead:
    """Update a candidate"""
    try:
        db = get_database()
        candidates_collection = db.candidates
        
        try:
            candidate = candidates_collection.find_one({"_id": ObjectId(candidate_id), "org_id": org_id})
        except:
            candidate = candidates_collection.find_one({"id": candidate_id, "org_id": org_id})
        
        if not candidate:
            raise HTTPException(status_code=404, detail="Candidate not found")
        
        update_data = {}
        if name is not None:
            update_data["name"] = name
        if phone is not None:
            update_data["phone"] = phone
        if gender is not None:
            update_data["gender"] = gender
        if source is not None:
            update_data["source"] = source
        if resume_url is not None:
            update_data["resume_url"] = resume_url
        
        update_data["updated_at"] = datetime.now(timezone.utc)
        
        candidates_collection.update_one(
            {"_id": candidate["_id"]},
            {"$set": update_data}
        )
        
        updated_candidate = candidates_collection.find_one({"_id": candidate["_id"]})
        updated_candidate["id"] = str(updated_candidate["_id"])
        updated_candidate.pop("_id", None)
        updated_candidate.pop("updated_at", None)
        
        return CandidateRead(**updated_candidate)
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error updating candidate: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to update candidate: {str(e)}")


@router.delete("/{candidate_id}")
def delete_candidate(
    candidate_id: str,
    org_id: str = Query("default"),
    current_user = Depends(get_current_user),
) -> dict:
    """Delete a candidate"""
    try:
        db = get_database()
        candidates_collection = db.candidates
        
        try:
            result = candidates_collection.delete_one({"_id": ObjectId(candidate_id), "org_id": org_id})
        except:
            result = candidates_collection.delete_one({"id": candidate_id, "org_id": org_id})
        
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Job not found")
        
        return {"message": "Candidate deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error deleting candidate: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to delete candidate: {str(e)}")
