import random
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import create_access_token, create_refresh_token, get_password_hash, verify_password
from app.core.email import EmailService
from app.models.user import EmailVerificationToken, PasswordResetToken, User
from app.schemas.auth import (
    ForgotPasswordRequest,
    LoginRequest,
    ResetPasswordRequest,
    SignupRequest,
    TokenPair,
    UserRead,
    VerifyEmailRequest,
)
from app.schemas.google_auth import GoogleLoginRequest


router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/signup", response_model=UserRead)
def signup(payload: SignupRequest) -> UserRead:
    from app.core.mongodb import get_database
    from bson import ObjectId
    
    try:
        db = get_database()
        users = db.users
        email_tokens = db.email_verification_tokens
        
        # Check if user already exists
        existing = users.find_one({"email": payload.email})
        if existing:
            print(f"User already exists with email: {payload.email}")
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered"
            )
        
        # Create user document
        user_doc = {
            "first_name": payload.first_name,
            "last_name": payload.last_name,
            "email": payload.email,
            "hashed_password": get_password_hash(payload.password),
            "google_id": None,
            "is_active": False,
            "is_superuser": False,
            "created_at": datetime.now(timezone.utc)
        }
        
        result = users.insert_one(user_doc)
        user_id = result.inserted_id
        print(f"User created with ID: {user_id}")
        
        # Generate verification code
        code = f"{random.randint(0, 999999):06d}"
        token_doc = {
            "user_id": user_id,
            "code": code,
            "expires_at": datetime.now(timezone.utc) + timedelta(minutes=30),
            "used": False,
            "created_at": datetime.now(timezone.utc)
        }
        email_tokens.insert_one(token_doc)
        print(f"Verification token created for user {user_id}")
        
        # Try to send verification email (don't fail if email service is not configured)
        try:
            email_sent = EmailService.send_verification_email(payload.email, code, payload.first_name)
            if not email_sent:
                print(f"Email service not configured. Verification code for {payload.email}: {code}")
        except Exception as e:
            print(f"Failed to send verification email: {e}")
            print(f"Verification code for {payload.email}: {code}")
        
        # Return user data
        user_doc["id"] = str(user_id)
        user_doc["_id"] = user_id  # Keep the original _id for compatibility
        return UserRead(**user_doc)
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Unexpected error in signup: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create account: {str(e)}"
        )


@router.post("/verify-email", response_model=TokenPair)
def verify_email(payload: VerifyEmailRequest) -> TokenPair:
    from app.core.mongodb import get_database
    from bson import ObjectId
    
    db = get_database()
    users = db.users
    email_tokens = db.email_verification_tokens
    
    # Find user by email
    user = users.find_one({"email": payload.email})
    if not user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid email or code"
        )
    
    # Find valid verification token
    token = email_tokens.find_one({
        "user_id": user["_id"],
        "code": payload.code,
        "used": False,
        "expires_at": {"$gt": datetime.now(timezone.utc)}
    })
    
    if not token:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired code"
        )
    
    # Mark token as used and activate user
    email_tokens.update_one(
        {"_id": token["_id"]},
        {"$set": {"used": True}}
    )
    users.update_one(
        {"_id": user["_id"]},
        {"$set": {"is_active": True}}
    )
    
    # Create tokens
    access = create_access_token(str(user["_id"]))
    refresh = create_refresh_token(str(user["_id"]))
    
    return TokenPair(access_token=access, refresh_token=refresh)


@router.post("/resend-verification-code")
def resend_verification_code(email: str) -> dict:
    """Resend email verification code"""
    from app.core.mongodb import get_database
    
    db = get_database()
    users = db.users
    email_tokens = db.email_verification_tokens
    
    # Find user by email
    user = users.find_one({"email": email})
    if not user:
        # Don't reveal if user exists
        return {"message": "If that email exists, a new code has been sent."}
    
    if user.get("is_active", False):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already verified"
        )

    # Generate new code
    code = f"{random.randint(0, 999999):06d}"
    token_doc = {
        "user_id": user["_id"],
        "code": code,
        "expires_at": datetime.now(timezone.utc) + timedelta(minutes=30),
        "used": False,
        "created_at": datetime.now(timezone.utc)
    }
    email_tokens.insert_one(token_doc)

    # Send verification code via email
    EmailService.send_verification_email(email, code, user["first_name"])

    return {"message": "If that email exists, a new code has been sent."}


@router.post("/login", response_model=TokenPair)
def login(payload: LoginRequest) -> TokenPair:
    from app.core.mongodb import get_database
    from app.core.security import verify_password
    
    db = get_database()
    users = db.users
    
    # Find user by email
    user = users.find_one({"email": payload.email})
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    # Verify password
    if not verify_password(payload.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    # Check if email is verified
    if not user.get("is_active", False):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Email not verified"
        )
    
    # Create tokens
    access = create_access_token(str(user["_id"]))
    refresh = create_refresh_token(str(user["_id"]))
    
    return TokenPair(access_token=access, refresh_token=refresh)


@router.post("/forgot-password")
def forgot_password(payload: ForgotPasswordRequest, db: Session = Depends(get_db)) -> dict:
    user = db.query(User).filter(User.email == payload.email).first()
    if not user:
        # Do not leak that user does not exist
        return {"message": "If that email exists, a reset link has been sent."}

    token_str = create_refresh_token(user.id)
    token = PasswordResetToken(
        user_id=user.id,
        token=token_str,
        expires_at=datetime.now(timezone.utc) + timedelta(hours=1),
    )
    db.add(token)
    db.commit()

    # Send reset link via email
    reset_link = f"http://localhost:5173/reset-password?token={token_str}"
    EmailService.send_password_reset_email(user.email, reset_link, user.first_name)

    return {"message": "If that email exists, a reset link has been sent."}


@router.post("/reset-password")
def reset_password(payload: ResetPasswordRequest, db: Session = Depends(get_db)) -> dict:
    token = (
        db.query(PasswordResetToken)
        .filter(
            PasswordResetToken.token == payload.token,
            PasswordResetToken.used.is_(False),
            PasswordResetToken.expires_at > datetime.now(timezone.utc),
        )
        .first()
    )
    if not token:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid or expired token")

    user = db.query(User).filter(User.id == token.user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid token")

    user.hashed_password = get_password_hash(payload.new_password)
    token.used = True
    db.add_all([user, token])
    db.commit()

    return {"message": "Password has been reset successfully."}


# Note: Google login is intentionally simplified and assumes that the caller
# has already obtained and validated a Google ID token on the client or via
# an API gateway. In a production setup you would verify the ID token against
# Google's public keys and extract the email and profile information.


@router.post("/google/login", response_model=TokenPair)
def google_login(payload: GoogleLoginRequest, db: Session = Depends(get_db)) -> TokenPair:
    user = db.query(User).filter(User.email == payload.email).first()
    if not user:
        user = User(
            first_name=payload.first_name,
            last_name=payload.last_name,
            email=payload.email,
            hashed_password="",
            google_id=payload.id_token,
            is_active=True,
        )
        db.add(user)
        db.commit()
        db.refresh(user)

    access = create_access_token(user.id)
    refresh = create_refresh_token(user.id)
    return TokenPair(access_token=access, refresh_token=refresh)



