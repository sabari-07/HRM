from fastapi import APIRouter, Depends, File, UploadFile, HTTPException
from sqlalchemy.orm import Session

from app.core.auth import get_current_user
from app.core.database import get_db
from app.core.storage import FileStorage
from app.models.user import User

router = APIRouter(prefix="/uploads", tags=["uploads"])


@router.post("/resume")
async def upload_resume(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
) -> dict:
    """Upload a resume file"""
    allowed_extensions = ["pdf", "doc", "docx"]
    file_path = await FileStorage.save_file(file, "resumes", allowed_extensions)
    file_url = FileStorage.get_file_url(file_path)
    
    return {
        "file_path": file_path,
        "file_url": file_url,
        "filename": file.filename,
    }


@router.post("/banner")
async def upload_banner(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
) -> dict:
    """Upload a career page banner"""
    allowed_extensions = ["png", "jpg", "jpeg"]
    file_path = await FileStorage.save_file(file, "banners", allowed_extensions)
    file_url = FileStorage.get_file_url(file_path)
    
    return {
        "file_path": file_path,
        "file_url": file_url,
        "filename": file.filename,
    }


@router.post("/document")
async def upload_document(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
) -> dict:
    """Upload a general document"""
    file_path = await FileStorage.save_file(file, "documents")
    file_url = FileStorage.get_file_url(file_path)
    
    return {
        "file_path": file_path,
        "file_url": file_url,
        "filename": file.filename,
    }
