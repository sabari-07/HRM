from datetime import datetime

from pydantic import BaseModel


class OrganizationCreate(BaseModel):
    name: str
    slug: str


class OrganizationRead(BaseModel):
    id: str | int
    name: str
    slug: str
    owner_user_id: str | int
    created_at: datetime

    class Config:
        from_attributes = True

