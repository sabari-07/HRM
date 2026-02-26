"""
Organizations API - MongoDB Version
Simplified to work without complex organization setup
"""
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from bson import ObjectId

from app.core.auth import get_current_user
from app.core.mongodb import get_database
from app.schemas.orgs import OrganizationRead


router = APIRouter(prefix="/orgs", tags=["organizations"])


@router.get("/my", response_model=list[OrganizationRead])
def list_my_organizations(current_user = Depends(get_current_user)) -> list[OrganizationRead]:
    """
    Get user's organizations
    For simplicity, returns a default organization
    """
    # Return a default organization for all users
    default_org = {
        "id": "default",
        "name": "My Organization",
        "slug": "default",
        "owner_user_id": str(current_user.id) if hasattr(current_user, 'id') else "1",
        "created_at": datetime.now(timezone.utc)
    }
    
    return [OrganizationRead(**default_org)]


@router.post("/", response_model=OrganizationRead)
def create_organization(
    name: str,
    slug: str,
    current_user = Depends(get_current_user),
) -> OrganizationRead:
    """
    Create a new organization (simplified)
    """
    db = get_database()
    organizations = db.organizations
    
    # Check if slug exists
    existing = organizations.find_one({"slug": slug})
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Slug already in use"
        )
    
    # Create organization
    org_doc = {
        "name": name,
        "slug": slug,
        "owner_user_id": str(current_user.id) if hasattr(current_user, 'id') else "1",
        "created_at": datetime.now(timezone.utc)
    }
    
    result = organizations.insert_one(org_doc)
    org_doc["id"] = str(result.inserted_id)
    
    return OrganizationRead(**org_doc)
