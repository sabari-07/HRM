import os
import uuid
from pathlib import Path
from typing import Optional
from fastapi import UploadFile, HTTPException

from app.core.config import get_settings

settings = get_settings()


class FileStorage:
    """File storage service for handling file uploads"""

    @staticmethod
    def ensure_upload_dir():
        """Ensure upload directory exists"""
        upload_path = Path(settings.upload_dir)
        upload_path.mkdir(parents=True, exist_ok=True)
        
        # Create subdirectories
        (upload_path / "resumes").mkdir(exist_ok=True)
        (upload_path / "banners").mkdir(exist_ok=True)
        (upload_path / "documents").mkdir(exist_ok=True)

    @staticmethod
    def validate_file(file: UploadFile, allowed_extensions: Optional[list[str]] = None) -> None:
        """Validate file extension and size"""
        if allowed_extensions is None:
            allowed_extensions = settings.allowed_extensions

        # Check file extension
        file_ext = file.filename.split(".")[-1].lower() if file.filename else ""
        if file_ext not in allowed_extensions:
            raise HTTPException(
                status_code=400,
                detail=f"File type not allowed. Allowed types: {', '.join(allowed_extensions)}"
            )

        # Check file size (if we can get it)
        if hasattr(file.file, 'seek') and hasattr(file.file, 'tell'):
            file.file.seek(0, 2)  # Seek to end
            file_size = file.file.tell()
            file.file.seek(0)  # Reset to beginning
            
            if file_size > settings.max_upload_size:
                max_size_mb = settings.max_upload_size / (1024 * 1024)
                raise HTTPException(
                    status_code=400,
                    detail=f"File too large. Maximum size: {max_size_mb}MB"
                )

    @staticmethod
    async def save_file(
        file: UploadFile,
        subdirectory: str = "documents",
        allowed_extensions: Optional[list[str]] = None
    ) -> str:
        """
        Save uploaded file to local storage
        
        Args:
            file: The uploaded file
            subdirectory: Subdirectory within upload_dir (e.g., 'resumes', 'banners')
            allowed_extensions: List of allowed file extensions
            
        Returns:
            str: Relative path to the saved file
        """
        FileStorage.ensure_upload_dir()
        FileStorage.validate_file(file, allowed_extensions)

        # Generate unique filename
        file_ext = file.filename.split(".")[-1].lower() if file.filename else "bin"
        unique_filename = f"{uuid.uuid4()}.{file_ext}"
        
        # Create full path
        file_path = Path(settings.upload_dir) / subdirectory / unique_filename
        
        # Save file
        try:
            contents = await file.read()
            with open(file_path, "wb") as f:
                f.write(contents)
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Failed to save file: {str(e)}")
        
        # Return relative path
        return f"{subdirectory}/{unique_filename}"

    @staticmethod
    def delete_file(file_path: str) -> bool:
        """Delete a file from storage"""
        try:
            full_path = Path(settings.upload_dir) / file_path
            if full_path.exists():
                full_path.unlink()
                return True
            return False
        except Exception as e:
            print(f"Failed to delete file: {e}")
            return False

    @staticmethod
    def get_file_url(file_path: str) -> str:
        """Get URL for accessing a file"""
        # In production, this would return a CDN or S3 URL
        # For now, return a local path
        return f"/uploads/{file_path}"


class S3Storage:
    """AWS S3 storage service (for production use)"""

    @staticmethod
    async def upload_to_s3(
        file: UploadFile,
        bucket: str,
        key: str
    ) -> str:
        """
        Upload file to AWS S3
        
        Args:
            file: The uploaded file
            bucket: S3 bucket name
            key: S3 object key (path)
            
        Returns:
            str: S3 URL of the uploaded file
        """
        # This is a placeholder for S3 integration
        # Uncomment and configure when using AWS S3
        
        # import boto3
        # from botocore.exceptions import ClientError
        
        # try:
        #     s3_client = boto3.client(
        #         's3',
        #         aws_access_key_id=settings.aws_access_key_id,
        #         aws_secret_access_key=settings.aws_secret_access_key,
        #         region_name=settings.aws_region
        #     )
        #     
        #     contents = await file.read()
        #     s3_client.put_object(
        #         Bucket=bucket,
        #         Key=key,
        #         Body=contents,
        #         ContentType=file.content_type
        #     )
        #     
        #     return f"https://{bucket}.s3.{settings.aws_region}.amazonaws.com/{key}"
        # except ClientError as e:
        #     raise HTTPException(status_code=500, detail=f"S3 upload failed: {str(e)}")
        
        raise NotImplementedError("S3 storage not configured")
