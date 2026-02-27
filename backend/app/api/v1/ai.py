"""
AI-powered features API endpoints
"""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import List, Optional

from app.core.auth import get_current_user
from app.core.bedrock import get_bedrock_service

router = APIRouter(prefix="/ai", tags=["ai"])


class GenerateSkillsRequest(BaseModel):
    """Request model for generating skills"""
    posting_title: str
    job_title: str
    department: str
    industry: str
    education: Optional[str] = None


class GenerateSkillsResponse(BaseModel):
    """Response model for generated skills"""
    skills: List[str]


class GenerateJobDescriptionRequest(BaseModel):
    """Request model for generating job description"""
    posting_title: str
    job_title: str
    department: str
    industry: str
    job_type: str
    work_mode: str
    number_of_vacancies: int
    work_experience_level: Optional[str] = None
    education: Optional[str] = None
    address: str
    city: str
    state_province: str
    postal_code: str
    country: str
    skills: List[str]
    salary_min: Optional[int] = None
    salary_max: Optional[int] = None
    salary_type: Optional[str] = None
    currency: Optional[str] = None


class GenerateJobDescriptionResponse(BaseModel):
    """Response model for generated job description"""
    description: str


@router.post("/generate-skills", response_model=GenerateSkillsResponse)
def generate_skills(
    payload: GenerateSkillsRequest,
    current_user = Depends(get_current_user)
) -> GenerateSkillsResponse:
    """
    Generate relevant skills based on job information using AWS Bedrock Claude
    """
    try:
        bedrock_service = get_bedrock_service()
        
        job_data = {
            "posting_title": payload.posting_title,
            "job_title": payload.job_title,
            "department": payload.department,
            "industry": payload.industry,
            "education": payload.education
        }
        
        skills = bedrock_service.generate_skills(job_data)
        
        return GenerateSkillsResponse(skills=skills)
    
    except Exception as e:
        print(f"Error in generate_skills endpoint: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate skills: {str(e)}"
        )


@router.post("/generate-job-description", response_model=GenerateJobDescriptionResponse)
def generate_job_description(
    payload: GenerateJobDescriptionRequest,
    current_user = Depends(get_current_user)
) -> GenerateJobDescriptionResponse:
    """
    Generate a comprehensive job description based on all job details using AWS Bedrock Claude
    """
    try:
        bedrock_service = get_bedrock_service()
        
        job_data = {
            "posting_title": payload.posting_title,
            "job_title": payload.job_title,
            "department": payload.department,
            "industry": payload.industry,
            "job_type": payload.job_type,
            "work_mode": payload.work_mode,
            "number_of_vacancies": payload.number_of_vacancies,
            "work_experience_level": payload.work_experience_level,
            "education": payload.education,
            "address": payload.address,
            "city": payload.city,
            "state_province": payload.state_province,
            "postal_code": payload.postal_code,
            "country": payload.country,
            "skills": payload.skills,
            "salary_min": payload.salary_min,
            "salary_max": payload.salary_max,
            "salary_type": payload.salary_type,
            "currency": payload.currency
        }
        
        description = bedrock_service.generate_job_description(job_data)
        
        return GenerateJobDescriptionResponse(description=description)
    
    except Exception as e:
        print(f"Error in generate_job_description endpoint: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate job description: {str(e)}"
        )
