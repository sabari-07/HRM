from functools import lru_cache
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # General
    app_name: str = "EasyHire Backend"
    environment: str = "development"
    debug: bool = True

    # Database - MongoDB
    mongodb_url: str = "mongodb://localhost:27017"
    mongodb_db_name: str = "easyhire_db"
    
    # Legacy SQLite (deprecated)
    database_url: str = "sqlite:///./easyhire.db"

    # Security
    secret_key: str = "CHANGE_ME_IN_PRODUCTION"
    access_token_expire_minutes: int = 60 * 24
    refresh_token_expire_minutes: int = 60 * 24 * 7
    algorithm: str = "HS256"

    # CORS
    backend_cors_origins: list[str] = ["http://localhost:5173"]

    # Email Configuration
    smtp_host: str = "smtp.gmail.com"
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: str = ""
    smtp_from_email: str = "noreply@easyhire.io"
    smtp_from_name: str = "EasyHire"

    # File Storage
    upload_dir: str = "./uploads"
    max_upload_size: int = 5 * 1024 * 1024  # 5MB
    allowed_extensions: list[str] = ["pdf", "doc", "docx", "png", "jpg", "jpeg"]

    # AWS S3 (optional, for production)
    aws_access_key_id: str = ""
    aws_secret_access_key: str = ""
    aws_session_token: str = ""  # For temporary credentials
    aws_s3_bucket: str = ""
    aws_region: str = "us-east-1"
    
    # AWS Bedrock (for AI features)
    aws_bedrock_region: str = "us-east-1"
    bedrock_model_id: str = "anthropic.claude-3-5-sonnet-20241022-v2:0"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


@lru_cache
def get_settings() -> Settings:
    return Settings()

