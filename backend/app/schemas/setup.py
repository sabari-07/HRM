from typing import Optional

from pydantic import BaseModel


class NamedItemCreate(BaseModel):
    org_id: int
    name: str
    description: Optional[str] = None


class NamedItemRead(BaseModel):
    id: int
    org_id: int
    name: str
    description: Optional[str] = None

    class Config:
        from_attributes = True


class ApplicationFormQuestionCreate(BaseModel):
    org_id: int
    question: str
    type: str
    options: Optional[list[str]] = None
    group: str
    enabled: bool = True
    required: bool = False


class ApplicationFormQuestionRead(BaseModel):
    id: int
    org_id: int
    question: str
    type: str
    options: Optional[list[str]] = None
    group: str
    enabled: bool
    required: bool

    class Config:
        from_attributes = True


class HiringPipelineCreate(BaseModel):
    org_id: int
    name: str
    config_json: str  # JSON string representing stages


class HiringPipelineRead(BaseModel):
    id: int
    org_id: int
    name: str
    config_json: str

    class Config:
        from_attributes = True


class EmailTemplateCreate(BaseModel):
    org_id: int
    name: str
    action_type: str
    content: str
    active: bool = True


class EmailTemplateRead(BaseModel):
    id: int
    org_id: int
    name: str
    action_type: str
    content: str
    active: bool

    class Config:
        from_attributes = True


class CareerPageSettingsCreate(BaseModel):
    org_id: int
    site_banner_url: Optional[str] = None
    title: str
    description: str
    primary_color: str


class CareerPageSettingsRead(BaseModel):
    id: int
    org_id: int
    site_banner_url: Optional[str]
    title: str
    description: str
    primary_color: str

    class Config:
        from_attributes = True

