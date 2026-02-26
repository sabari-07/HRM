"""
Organizations API - MongoDB Version (Simplified)
"""
from datetime import datetime, timezone
from fastapi import APIRouter, Depends
from app.core.auth import get_current_user
from app.schemas.orgs import OrganizationRead

router = APIRouter(prefix="/orgs", tags=["organizations"])


@router.get("/my", response_model=list[OrganizationRead])
def list_my_organizations(current_user = Depends(get_current_user)) -> list[OrganizationRead]:
    """
    Get user's organizations
    Returns a default organization for simplicity
    """
    return [OrganizationRead(
        id=1,
        name="My Organization",
        slug="default",
        owner_user_id=1,
        created_at=datetime.now(timezone.utc)
    )]


