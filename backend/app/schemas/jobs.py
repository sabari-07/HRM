from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class JobCreate(BaseModel):
    org_id: Optional[str] = "default"
    posting_title: str
    job_title: str
    department: str
    number_of_vacancies: int
    industry: str
    job_type: str
    target_hire_date: datetime
    work_mode: str
    address: str
    city: str
    country: str
    state_province: str
    postal_code: str
    salary_min: Optional[int] = None
    salary_max: Optional[int] = None
    salary_type: Optional[str] = None
    currency: Optional[str] = None
    skills: Optional[list[str]] = None
    description: Optional[str] = None
    urgent: bool = False
    pipeline_id: Optional[int] = None
    pipeline_stages: Optional[list[str]] = None


class JobRead(BaseModel):
    id: str
    org_id: str
    posting_title: str
    job_title: str
    department: str
    number_of_vacancies: int
    industry: str
    job_type: str
    target_hire_date: datetime
    work_mode: str
    city: str
    country: str
    status: str
    created_at: datetime
    urgent: bool
    pipeline_stages: Optional[list[str]] = None

    class Config:
        from_attributes = True


class CandidateCreate(BaseModel):
    name: str
    email: str
    phone: Optional[str] = None
    gender: Optional[str] = None
    source: Optional[str] = None
    resume_url: Optional[str] = None


class ApplicationCreate(BaseModel):
    candidate: CandidateCreate


class ApplicationRead(BaseModel):
    id: str
    name: str
    email: str
    phone: Optional[str] = None
    source: Optional[str] = None
    resume_url: Optional[str] = None
    resume_score: Optional[int] = None
    gender: Optional[str] = None
    status: str
    created_at: str
    applied_at: str



class JobUpdate(BaseModel):
    posting_title: Optional[str] = None
    job_title: Optional[str] = None
    department: Optional[str] = None
    number_of_vacancies: Optional[int] = None
    industry: Optional[str] = None
    job_type: Optional[str] = None
    target_hire_date: Optional[datetime] = None
    work_mode: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    country: Optional[str] = None
    state_province: Optional[str] = None
    postal_code: Optional[str] = None
    salary_min: Optional[int] = None
    salary_max: Optional[int] = None
    salary_type: Optional[str] = None
    currency: Optional[str] = None
    skills: Optional[list[str]] = None
    description: Optional[str] = None
    status: Optional[str] = None
    urgent: Optional[bool] = None
    pipeline_id: Optional[int] = None
    pipeline_stages: Optional[list[str]] = None


class CandidateRead(BaseModel):
    id: str
    org_id: str
    name: str
    email: str
    phone: Optional[str] = None
    gender: Optional[str] = None
    source: Optional[str] = None
    resume_url: Optional[str] = None
    resume_score: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True
