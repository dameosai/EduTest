import os
import io
import base64
import uuid
import datetime
import random
import string
import pyotp
import qrcode
from typing import Optional, Dict, Any, List, Set
from fastapi import FastAPI, HTTPException, Depends, Header, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

from api.database import db
from api.email_service import (
    send_password_reset_email,
    send_account_activation_email,
    send_email_change_code,
)
from api.exam_generator import (
    generate_exam_data,
    CLASSES,
    SUBJECTS,
    CHAPTERS_MAP,
)
from api.security import (
    hash_password,
    verify_password,
    create_access_token,
    verify_access_token,
    create_activation_token,
    verify_activation_token,
)

load_dotenv()

APP_URL: str = os.getenv("APP_URL", "http://localhost:3000").rstrip("/")

app = FastAPI(
    title="Next.js + Python Auth Backend - EDUTEST",
    description="Python FastAPI backend with Teacher/Admin Role Management, 24-Hour Account Activation, Bcrypt User-Bound Encryption, and Brevo SMTP",
    version="2.1.0",
    docs_url="/api/docs",
    openapi_url="/api/openapi.json",
)

# Enable CORS for cross-origin requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# In-memory storage model for 6-character reset verification codes
class ResetCodeEntry(BaseModel):
    code: str
    created_at: datetime.datetime
    verified: bool = False


reset_codes_db: Dict[str, ResetCodeEntry] = {}

# In-memory storage for consumed activation tokens (enforces single-use)
consumed_activation_tokens: Set[str] = set()


# Request and Response Models
class LoginRequest(BaseModel):
    email: str
    password: str


class SignupRequest(BaseModel):
    name: str
    email: str
    password: str


class ActivateAccountRequest(BaseModel):
    token: str


class ResendActivationRequest(BaseModel):
    email: str


class ForgotPasswordRequest(BaseModel):
    email: str


class VerifyCodeRequest(BaseModel):
    email: str
    code: str


class ResetPasswordRequest(BaseModel):
    email: str
    code: str
    new_password: str


class SocialLoginRequest(BaseModel):
    provider: str  # 'google', 'facebook', 'apple'


class UserResponse(BaseModel):
    id: str
    name: str
    email: str
    role: str = "teacher"
    is_active: bool = False


class AuthResponse(BaseModel):
    success: bool
    message: str
    token: Optional[str] = None
    user: Optional[UserResponse] = None
    requires_2fa: bool = False
    temp_token: Optional[str] = None


class Verify2FALoginRequest(BaseModel):
    temp_token: str
    code: str


class Enable2FARequest(BaseModel):
    secret: str
    code: str


class Disable2FARequest(BaseModel):
    password: Optional[str] = None
    code: Optional[str] = None


class UpdateSettingsRequest(BaseModel):
    email_exam_alerts: Optional[bool] = True
    weekly_digest: Optional[bool] = True
    syllabus_updates: Optional[bool] = True
    system_announcements: Optional[bool] = False
    two_step_auth: Optional[bool] = False
    code_on_email: Optional[bool] = True


class MessageResponse(BaseModel):
    success: bool
    message: str


# JWT Authentication Dependency
def get_current_user(authorization: Optional[str] = Header(None)) -> Dict[str, Any]:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or malformed Authorization header. Expected 'Bearer <JWT_TOKEN>'",
        )
    token = authorization.split(" ", 1)[1]
    payload: Optional[Dict[str, Any]] = verify_access_token(token)
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid, expired, or tampered JWT access token.",
        )
    return payload


# -------------------------------------------------------------
# Core API Routes
# -------------------------------------------------------------
@app.get("/")
@app.get("/api")
def root() -> Dict[str, Any]:
    routes: List[str] = [
        "/api/auth/login",
        "/api/auth/signup",
        "/api/auth/activate",
        "/api/auth/resend-activation",
        "/api/auth/forgot-password/send-code",
        "/api/auth/forgot-password/verify-code",
        "/api/auth/forgot-password/reset-password",
        "/api/auth/social-login",
        "/api/auth/me",
        "/api/health",
    ]
    return {
        "status": "online",
        "service": "EDUTEST Auth API",
        "roles": ["teacher", "admin"],
        "database": db.health_check(),
        "security": {
            "password_encryption": "Bcrypt with User-Bound Identity Pepper",
            "tokenization": "Production HS256 JWT",
            "account_activation": "24-Hour Single-Use Signed Token",
        },
        "routes": routes,
    }


@app.get("/health")
@app.get("/api/health")
def health_check() -> Dict[str, Any]:
    return {
        "status": "healthy",
        "database": db.health_check(),
        "timestamp": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    }


# -------------------------------------------------------------
# Protected Route (Verifies JWT Token)
# -------------------------------------------------------------
@app.get("/auth/me")
@app.get("/api/auth/me")
def get_me(user: Dict[str, Any] = Depends(get_current_user)) -> Dict[str, Any]:
    """
    Protected endpoint verifying JWT tokenization.
    """
    user_id: Optional[Any] = user.get("sub")
    email: Optional[Any] = user.get("email")
    name: Optional[Any] = user.get("name")
    role: Optional[Any] = user.get("role", "teacher")
    issued_at: Optional[Any] = user.get("iat")
    expires_at: Optional[Any] = user.get("exp")

    return {
        "authenticated": True,
        "user": {
            "id": user_id,
            "email": email,
            "name": name,
            "role": role,
            "issued_at": issued_at,
            "expires_at": expires_at,
        },
    }


# -------------------------------------------------------------
# Authentication Routes
# -------------------------------------------------------------
@app.post("/auth/login", response_model=AuthResponse)
@app.post("/api/auth/login", response_model=AuthResponse)
def login(payload: LoginRequest) -> AuthResponse:
    email = payload.email.lower().strip()
    user = db.get_user_by_email(email)

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password. Please try again.",
        )

    # Verifies user-bound bcrypt password encryption.
    is_valid = verify_password(payload.password, email, str(user["password_hash"]))
    if not is_valid:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password. Please try again.",
        )

    # Check if account is activated
    if not user.get("is_active", False):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account not activated yet. Please check your email to activate your account before signing in.",
        )

    user_id_str = str(user["id"])
    user_email_str = str(user["email"])
    user_name_str = str(user["name"])
    user_role_str = str(user.get("role", "teacher"))

    # Check if 2-Step Verification (Authenticator App) is enabled
    if user.get("two_factor_enabled") and user.get("totp_secret"):
        temp_token = create_access_token(user_id_str, user_email_str, user_name_str, role="2fa_pending")
        return AuthResponse(
            success=True,
            message="2-Step Verification required. Please enter the 6-digit verification code from your Authenticator app.",
            requires_2fa=True,
            temp_token=temp_token,
        )

    # Issue production-grade JWT token including user role
    token = create_access_token(user_id_str, user_email_str, user_name_str, role=user_role_str)

    return AuthResponse(
        success=True,
        message=f"Welcome back, {user_name_str} ({user_role_str.capitalize()})!",
        token=token,
        user=UserResponse(
            id=user_id_str,
            name=user_name_str,
            email=user_email_str,
            role=user_role_str,
            is_active=True,
        ),
    )


@app.post("/auth/login/verify-2fa", response_model=AuthResponse)
@app.post("/api/auth/login/verify-2fa", response_model=AuthResponse)
def verify_2fa_login(payload: Verify2FALoginRequest) -> AuthResponse:
    decoded = verify_access_token(payload.temp_token)
    if not decoded or decoded.get("role") != "2fa_pending":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="2-Step Verification session expired. Please sign in again.",
        )

    uid = str(decoded.get("sub", ""))
    user = db.get_user_by_id(uid)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User account not found.",
        )

    totp_secret = str(user.get("totp_secret", "") or "")
    if not totp_secret:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="2-Step Verification is not configured for this account.",
        )

    totp = pyotp.TOTP(totp_secret)
    if not totp.verify(payload.code.strip(), valid_window=1):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid 6-digit Authenticator code. Please check your Authenticator app and try again.",
        )

    user_id_str = str(user["id"])
    user_email_str = str(user["email"])
    user_name_str = str(user["name"])
    user_role_str = str(user.get("role", "teacher"))

    token = create_access_token(user_id_str, user_email_str, user_name_str, role=user_role_str)
    db.add_activity_log(
        user_id_str,
        action="2-Step Verification Login Succeeded",
        category="auth",
        details="Authenticated successfully using TOTP Authenticator code.",
    )

    return AuthResponse(
        success=True,
        message=f"Welcome back, {user_name_str} ({user_role_str.capitalize()})!",
        token=token,
        requires_2fa=False,
        user=UserResponse(
            id=user_id_str,
            name=user_name_str,
            email=user_email_str,
            role=user_role_str,
            is_active=True,
        ),
    )


@app.post("/auth/signup", response_model=AuthResponse)
@app.post("/api/auth/signup", response_model=AuthResponse)
def signup(payload: SignupRequest) -> AuthResponse:
    email = payload.email.lower().strip()

    if db.get_user_by_email(email):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email already exists.",
        )

    if len(payload.password) < 6:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password must be at least 6 characters long.",
        )

    user_id = f"usr_{uuid.uuid4().hex[:10]}"
    name = payload.name.strip() or "User"
    role = "teacher"  # Default role is Teacher

    # Separate Bcrypt encryption for each password with identity-bound salt/pepper
    password_hash = hash_password(payload.password, email)

    # Create account with Teacher role and inactive status
    new_user = db.create_user(
        user_id=user_id,
        name=name,
        email=email,
        password_hash=password_hash,
        role=role,
        is_active=False,
    )

    # Generate 24-hour single-use activation token
    activation_token = create_activation_token(user_id, email)
    activation_url = f"{APP_URL}/auth/activate?token={activation_token}"
    expires_at = datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=24)
    db.save_activation_token(email, activation_token, expires_at)

    # Dispatch account activation email
    send_account_activation_email(email, name, activation_url)

    return AuthResponse(
        success=True,
        message="Registration successful as Teacher! An activation link has been sent to your email. Please activate your account before logging in.",
        token=None,
        user=UserResponse(
            id=str(new_user["id"]),
            name=str(new_user["name"]),
            email=str(new_user["email"]),
            role=role,
            is_active=False,
        ),
    )


@app.post("/auth/activate", response_model=MessageResponse)
@app.post("/api/auth/activate", response_model=MessageResponse)
def activate_account(payload: ActivateAccountRequest) -> MessageResponse:
    """
    Activates a user account using a 24-hour single-use token.
    If already used or expired, strictly rejects and shows expired notification.
    """
    token = payload.token.strip()
    decoded = verify_activation_token(token)

    if not decoded:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This activation link has expired or is invalid. Activation links are only valid for 24 hours.",
        )

    jti = str(decoded.get("jti", ""))
    email = str(decoded.get("email", "")).lower().strip()
    token_sub = str(decoded.get("sub", "")).strip()
    user = db.get_user_by_email(email)

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User account not found.",
        )

    # Invalidate tokens from prior deleted or superseded registrations
    if token_sub and str(user.get("id")) != token_sub:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This activation link belongs to an older registration and is no longer valid. Please use the newest activation link sent to your email.",
        )

    # Single-use check: if token was already consumed or user is already active, reject!
    if user.get("is_active", False):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This account has already been activated. You can sign in directly.",
        )

    if db.is_activation_token_used(token) or (jti in consumed_activation_tokens):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This activation link has expired or has already been used.",
        )

    # Mark token as consumed in DB and memory so it cannot be used again
    db.mark_activation_token_used(token)
    consumed_activation_tokens.add(jti)

    # Activate the account
    db.activate_user(email)

    return MessageResponse(
        success=True,
        message="Account successfully activated! Welcome to EDUTEST as a Teacher. You can now sign in.",
    )


@app.post("/auth/resend-activation", response_model=MessageResponse)
@app.post("/api/auth/resend-activation", response_model=MessageResponse)
def resend_activation(payload: ResendActivationRequest) -> MessageResponse:
    email = payload.email.lower().strip()
    user = db.get_user_by_email(email)

    if not user:
        return MessageResponse(
            success=True,
            message="If an unactivated account exists for this email, a new activation link has been sent.",
        )

    if user.get("is_active", False):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This account is already activated. You can sign in directly.",
        )

    user_id = str(user["id"])
    name = str(user["name"])
    activation_token = create_activation_token(user_id, email)
    activation_url = f"{APP_URL}/auth/activate?token={activation_token}"
    expires_at = datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=24)
    db.save_activation_token(email, activation_token, expires_at)

    send_account_activation_email(email, name, activation_url)

    return MessageResponse(
        success=True,
        message=f"A fresh 24-hour activation link has been sent to {email}.",
    )


@app.post("/auth/forgot-password", response_model=MessageResponse)
@app.post("/api/auth/forgot-password", response_model=MessageResponse)
@app.post("/auth/forgot-password/send-code", response_model=MessageResponse)
@app.post("/api/auth/forgot-password/send-code", response_model=MessageResponse)
def send_reset_code(payload: ForgotPasswordRequest) -> MessageResponse:
    email = payload.email.lower().strip()
    if not email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email address is required.",
        )

    characters = string.ascii_uppercase + string.digits
    code = "".join(random.choices(characters, k=6))
    now = datetime.datetime.now(datetime.timezone.utc)
    expires_at = now + datetime.timedelta(minutes=15)

    # Persist in Database and memory cache
    db.save_reset_code(email, code, expires_at)
    reset_codes_db[email] = ResetCodeEntry(
        code=code,
        created_at=now,
        verified=False,
    )

    send_password_reset_email(email, code)

    return MessageResponse(
        success=True,
        message=f"A 6-digit/character verification code has been sent to {email}.",
    )


@app.post("/auth/forgot-password/verify-code", response_model=MessageResponse)
@app.post("/api/auth/forgot-password/verify-code", response_model=MessageResponse)
def verify_reset_code(payload: VerifyCodeRequest) -> MessageResponse:
    email = payload.email.lower().strip()
    entry: Optional[ResetCodeEntry] = reset_codes_db.get(email)
    db_entry = db.get_reset_code(email)

    submitted_code = payload.code.strip().upper()
    is_mem_valid = entry is not None and entry.code.upper() == submitted_code
    is_db_valid = db_entry is not None and str(db_entry.get("code", "")).upper() == submitted_code

    if not (is_db_valid or is_mem_valid):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired verification code. Please check and try again.",
        )

    db.mark_reset_code_verified(email)
    if entry:
        entry.verified = True

    return MessageResponse(
        success=True,
        message="Code verified successfully! You may now set a new password.",
    )


@app.post("/auth/forgot-password/reset-password", response_model=MessageResponse)
@app.post("/api/auth/forgot-password/reset-password", response_model=MessageResponse)
def reset_password(payload: ResetPasswordRequest) -> MessageResponse:
    email = payload.email.lower().strip()
    entry: Optional[ResetCodeEntry] = reset_codes_db.get(email)
    db_entry = db.get_reset_code(email)

    submitted_code = payload.code.strip().upper()
    mem_verified = entry is not None and entry.code.upper() == submitted_code and entry.verified
    db_verified = (
        db_entry is not None
        and str(db_entry.get("code", "")).upper() == submitted_code
        and bool(db_entry.get("verified", False))
    )

    if not (mem_verified or db_verified):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unauthorized or invalid verification code. Please re-verify.",
        )

    if len(payload.new_password) < 6:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="New password must be at least 6 characters long.",
        )

    new_password_hash = hash_password(payload.new_password, email)
    db.update_password(email, new_password_hash)

    # Invalidate code from both Database and memory
    db.delete_reset_code(email)
    reset_codes_db.pop(email, None)

    return MessageResponse(
        success=True,
        message="Your password has been reset successfully! You can now sign in.",
    )


@app.post("/auth/social-login", response_model=AuthResponse)
@app.post("/api/auth/social-login", response_model=AuthResponse)
def social_login(payload: SocialLoginRequest) -> AuthResponse:
    provider = payload.provider.lower()
    if provider not in ["google", "facebook", "apple"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported provider: {provider}",
        )

    mock_email = f"user.{provider}@example.com"
    existing = db.get_user_by_email(mock_email)
    name = f"{provider.capitalize()} User"

    if not existing:
        dummy_hash = hash_password(uuid.uuid4().hex, mock_email)
        user_id = f"usr_{provider}_{uuid.uuid4().hex[:8]}"
        user = db.create_user(
            user_id=user_id,
            name=name,
            email=mock_email,
            password_hash=dummy_hash,
            role="teacher",
            is_active=True,
        )
    else:
        user = existing

    user_id_str = str(user["id"])
    user_email_str = str(user["email"])
    user_name_str = str(user["name"])
    user_role_str = str(user.get("role", "teacher"))

    token = create_access_token(user_id_str, user_email_str, user_name_str, role=user_role_str)

    return AuthResponse(
        success=True,
        message=f"Successfully signed in with {provider.capitalize()}!",
        token=token,
        user=UserResponse(
            id=user_id_str,
            name=user_name_str,
            email=user_email_str,
            role=user_role_str,
            is_active=True,
        ),
    )


# =============================================================
# Teacher Platform Request & Response Models
# =============================================================
class UpdateProfileRequest(BaseModel):
    first_name: Optional[str] = ""
    last_name: Optional[str] = ""
    mobile_number: Optional[str] = ""
    permanent_address: Optional[str] = ""
    residential_address: Optional[str] = ""
    school_name: Optional[str] = ""
    school_logo: Optional[str] = ""
    profile_image: Optional[str] = ""


class EmailChangeInitRequest(BaseModel):
    new_email: str


class EmailChangeVerifyRequest(BaseModel):
    old_email_code: str
    new_email_code: str


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str


class GenerateExamRequest(BaseModel):
    title: Optional[str] = ""
    class_name: str
    subject: str
    exam_type: str
    chapter_info: Optional[str] = ""
    school_name: Optional[str] = ""
    school_logo: Optional[str] = ""
    mcqs_count: int = 10
    short_questions_count: int = 5
    long_questions_count: int = 3


class SaveExamRequest(BaseModel):
    title: str
    class_name: str
    subject: str
    exam_type: str
    chapter_info: Optional[str] = ""
    school_name: Optional[str] = ""
    school_logo: Optional[str] = ""
    mcqs_count: int = 10
    short_questions_count: int = 5
    long_questions_count: int = 3
    total_marks: int = 50
    time_allowed: str = "2 Hours"
    questions_data: Dict[str, Any]


class CreateTicketRequest(BaseModel):
    name: str
    email: str
    subject: str
    message: str
    priority: str = "medium"
    image_data: Optional[str] = None


def get_current_teacher_user(authorization: Optional[str] = Header(None)) -> Dict[str, Any]:
    """
    Extracts and strictly validates the authenticated user from the Authorization Bearer JWT.
    Raises 401 Unauthorized if token is missing, invalid, or expired.
    """
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Valid authorization token required. Please sign in.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    token = authorization.split(" ", 1)[1].strip()
    decoded = verify_access_token(token)
    if not decoded:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session token has expired or is invalid. Please sign in again.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    uid = str(decoded.get("sub", ""))
    user = db.get_user_by_id(uid)
    if not user:
        user = db.get_user_by_email(str(decoded.get("email", "")))

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User account associated with this token was not found.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.get("is_active", True):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account is not activated. Please verify your activation link.",
        )

    return user


# =============================================================
# Teacher Platform API Endpoints
# =============================================================

# 1. Dashboard Overview Stats
@app.get("/api/teacher/dashboard")
def get_teacher_dashboard(user: Dict[str, Any] = Depends(get_current_teacher_user)) -> Dict[str, Any]:
    stats = db.get_teacher_dashboard_stats(str(user["id"]))
    return {
        "success": True,
        "teacher": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"],
            "role": user.get("role", "teacher"),
        },
        "stats": stats,
    }


# 2. Profile Management
@app.get("/api/teacher/profile")
def get_teacher_profile(user: Dict[str, Any] = Depends(get_current_teacher_user)) -> Dict[str, Any]:
    existing_profile = db.get_user_profile(str(user["id"]))
    if existing_profile:
        return {"success": True, "profile": existing_profile}

    fallback_profile: Dict[str, Any] = {
        "id": str(user.get("id", "")),
        "name": str(user.get("name", "")),
        "email": str(user.get("email", "")),
        "role": str(user.get("role", "teacher")),
        "first_name": "",
        "last_name": "",
        "mobile_number": "",
        "permanent_address": "",
        "residential_address": "",
        "school_name": "",
        "school_logo": "",
        "profile_image": "",
    }
    return {"success": True, "profile": fallback_profile}


@app.put("/api/teacher/profile", response_model=MessageResponse)
def update_teacher_profile(payload: UpdateProfileRequest, user: Dict[str, Any] = Depends(get_current_teacher_user)) -> MessageResponse:
    db.update_user_profile(str(user["id"]), payload.model_dump())
    db.add_activity_log(
        str(user["id"]),
        action="Updated Personal Profile",
        category="profile",
        details="Modified teacher personal and school details.",
    )
    return MessageResponse(success=True, message="Profile updated successfully!")


# 3. Dual-Verification Email Change
@app.post("/api/teacher/email-change/request", response_model=MessageResponse)
def request_email_change(payload: EmailChangeInitRequest, user: Dict[str, Any] = Depends(get_current_teacher_user)) -> MessageResponse:
    old_email = str(user["email"]).lower().strip()
    new_email = payload.new_email.lower().strip()

    if old_email == new_email:
        raise HTTPException(status_code=400, detail="New email must be different from current email.")

    if db.get_user_by_email(new_email):
        raise HTTPException(status_code=400, detail="This new email address is already registered.")

    chars = string.ascii_uppercase + string.digits
    old_code = "".join(random.choices(chars, k=6))
    new_code = "".join(random.choices(chars, k=6))
    expires_at = datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(minutes=15)

    db.create_email_change_request(
        user_id=str(user["id"]),
        old_email=old_email,
        new_email=new_email,
        old_code=old_code,
        new_code=new_code,
        expires_at=expires_at,
    )

    # Dispatch verification codes to both emails
    send_email_change_code(old_email, old_code, is_new=False)
    send_email_change_code(new_email, new_code, is_new=True)

    db.add_activity_log(
        str(user["id"]),
        action="Initiated Email Change Request",
        category="profile",
        details=f"Requested change from {old_email} to {new_email}.",
    )

    return MessageResponse(
        success=True,
        message=f"Verification codes sent! Please enter the code sent to {old_email} and the code sent to {new_email}.",
    )


@app.post("/api/teacher/email-change/verify", response_model=MessageResponse)
def verify_email_change(payload: EmailChangeVerifyRequest, user: Dict[str, Any] = Depends(get_current_teacher_user)) -> MessageResponse:
    req = db.get_email_change_request(str(user["id"]))
    if not req:
        raise HTTPException(status_code=400, detail="No active email change request found. Please request a new one.")

    old_code = payload.old_email_code.strip().upper()
    new_code = payload.new_email_code.strip().upper()

    if req["old_email_code"] != old_code:
        raise HTTPException(status_code=400, detail="Invalid verification code for your previous email.")

    if req["new_email_code"] != new_code:
        raise HTTPException(status_code=400, detail="Invalid verification code for your new email.")

    new_email = str(req["new_email"])
    db.complete_email_change(str(user["id"]), new_email)

    db.add_activity_log(
        str(user["id"]),
        action="Completed Email Update",
        category="profile",
        details=f"Successfully changed primary account email to {new_email}.",
    )

    return MessageResponse(
        success=True,
        message="Email successfully updated! You can now use your new email for signing in.",
    )


# 4. Password Change (from Settings)
@app.post("/api/teacher/change-password", response_model=MessageResponse)
def change_teacher_password(payload: ChangePasswordRequest, user: Dict[str, Any] = Depends(get_current_teacher_user)) -> MessageResponse:
    user_record = db.get_user_by_id(str(user["id"]))
    if not user_record:
        raise HTTPException(status_code=404, detail="User account not found.")

    email = str(user_record["email"])
    current_hash = str(user_record["password_hash"])

    if not verify_password(payload.current_password, email, current_hash):
        raise HTTPException(status_code=400, detail="Current password is incorrect.")

    if len(payload.new_password) < 6:
        raise HTTPException(status_code=400, detail="New password must be at least 6 characters long.")

    new_hash = hash_password(payload.new_password, email)
    db.update_password(email, new_hash)

    db.add_activity_log(
        str(user["id"]),
        action="Changed Account Password",
        category="settings",
        details="Updated account password securely.",
    )

    return MessageResponse(success=True, message="Password updated successfully!")


# 5. Authenticator App 2-Step Verification (TOTP)
@app.get("/api/teacher/2fa/status")
def get_2fa_status(user: Dict[str, Any] = Depends(get_current_teacher_user)) -> Dict[str, Any]:
    two_fa_info = db.get_user_2fa_info(str(user["id"]))
    is_enabled = two_fa_info.get("enabled", False)
    return {"success": True, "enabled": is_enabled, "two_factor_enabled": is_enabled}


@app.post("/api/teacher/2fa/setup")
def setup_2fa(user: Dict[str, Any] = Depends(get_current_teacher_user)) -> Dict[str, Any]:
    secret = pyotp.random_base32()
    totp = pyotp.TOTP(secret)
    email_clean = str(user.get("email", "teacher@edutest.com"))
    uri = totp.provisioning_uri(name=email_clean, issuer_name="EDUTEST")

    qr = qrcode.QRCode(box_size=6, border=2)
    qr.add_data(uri)
    qr.make(fit=True)
    img = qr.make_image(fill_color="black", back_color="white")
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    qr_b64 = f"data:image/png;base64,{base64.b64encode(buf.getvalue()).decode('utf-8')}"

    return {
        "success": True,
        "secret": secret,
        "otpauth_url": uri,
        "qr_code": qr_b64,
    }


@app.post("/api/teacher/2fa/verify-and-enable", response_model=MessageResponse)
def verify_and_enable_2fa(payload: Enable2FARequest, user: Dict[str, Any] = Depends(get_current_teacher_user)) -> MessageResponse:
    secret = payload.secret.strip()
    code = payload.code.strip()

    totp = pyotp.TOTP(secret)
    if not totp.verify(code, valid_window=1):
        raise HTTPException(
            status_code=400,
            detail="Invalid 6-digit Authenticator code. Make sure you entered the current code from your Authenticator app.",
        )

    db.enable_user_2fa(str(user["id"]), secret)
    db.add_activity_log(
        str(user["id"]),
        action="Enabled 2-Step Verification",
        category="settings",
        details="Configured Google Authenticator / Microsoft Authenticator app.",
    )
    db.create_user_notification(
        str(user["id"]),
        title="2-Step Verification Enabled",
        message="Your account is now protected with Authenticator app 2FA.",
        notif_type="security",
        link="/teacher/settings",
    )
    return MessageResponse(success=True, message="2-Step Verification enabled successfully!")


@app.post("/api/teacher/2fa/disable", response_model=MessageResponse)
def disable_2fa(payload: Disable2FARequest, user: Dict[str, Any] = Depends(get_current_teacher_user)) -> MessageResponse:
    user_record = db.get_user_by_id(str(user["id"]))
    if not user_record:
        raise HTTPException(status_code=404, detail="User account not found.")

    # Validate with password or current TOTP code
    verified = False
    if payload.password:
        email = str(user_record["email"])
        current_hash = str(user_record["password_hash"])
        if verify_password(payload.password, email, current_hash):
            verified = True

    if not verified and payload.code and user_record.get("totp_secret"):
        totp = pyotp.TOTP(str(user_record["totp_secret"]))
        if totp.verify(payload.code.strip(), valid_window=1):
            verified = True

    if not verified:
        raise HTTPException(
            status_code=400,
            detail="Current account password or valid Authenticator code is required to disable 2-Step Verification.",
        )

    db.disable_user_2fa(str(user["id"]))
    db.add_activity_log(
        str(user["id"]),
        action="Disabled 2-Step Verification",
        category="settings",
        details="2-Step Verification with Authenticator app was disabled.",
    )
    db.create_user_notification(
        str(user["id"]),
        title="2-Step Verification Disabled",
        message="Warning: 2-Step Verification has been disabled for your account.",
        notif_type="security",
        link="/teacher/settings",
    )
    return MessageResponse(success=True, message="2-Step Verification has been disabled.")


# 6. Teacher Settings (Notification & Privacy Preferences)
@app.get("/api/teacher/settings")
def get_teacher_settings(user: Dict[str, Any] = Depends(get_current_teacher_user)) -> Dict[str, Any]:
    settings = db.get_user_settings(str(user["id"]))
    two_fa = db.get_user_2fa_info(str(user["id"]))
    settings["two_step_auth"] = two_fa.get("enabled", False)
    return {"success": True, "settings": settings}


@app.put("/api/teacher/settings", response_model=MessageResponse)
def update_teacher_settings(payload: UpdateSettingsRequest, user: Dict[str, Any] = Depends(get_current_teacher_user)) -> MessageResponse:
    db.update_user_settings(str(user["id"]), payload.model_dump())
    db.add_activity_log(
        str(user["id"]),
        action="Updated Settings Preferences",
        category="settings",
        details="Saved notification and privacy preferences.",
    )
    return MessageResponse(success=True, message="Settings saved successfully!")


# 7. Notifications
@app.get("/api/teacher/notifications")
def get_teacher_notifications(user: Dict[str, Any] = Depends(get_current_teacher_user)) -> Dict[str, Any]:
    notifs = db.get_user_notifications(str(user["id"]), limit=20)
    unread = sum(1 for n in notifs if not n.get("is_read", False))
    return {"success": True, "notifications": notifs, "unread_count": unread}


@app.put("/api/teacher/notifications/{notif_id}/read", response_model=MessageResponse)
def mark_notif_read(notif_id: str, user: Dict[str, Any] = Depends(get_current_teacher_user)) -> MessageResponse:
    db.mark_notification_as_read(notif_id, str(user["id"]))
    return MessageResponse(success=True, message="Notification marked as read.")


@app.put("/api/teacher/notifications/mark-all-read", response_model=MessageResponse)
def mark_all_notifs_read(user: Dict[str, Any] = Depends(get_current_teacher_user)) -> MessageResponse:
    db.mark_all_notifications_as_read(str(user["id"]))
    return MessageResponse(success=True, message="All notifications marked as read.")


# 8. Syllabus Reference (Loaded dynamically from Database)
@app.get("/api/teacher/syllabus")
def get_syllabus(user: Dict[str, Any] = Depends(get_current_teacher_user)) -> Dict[str, Any]:
    syl = db.get_syllabus_from_db()
    return {
        "success": True,
        "classes": syl.get("classes", CLASSES),
        "subjects": syl.get("subjects", SUBJECTS),
        "chapters_map": syl.get("chapters_map", CHAPTERS_MAP),
    }


# 6. Generate Exam (Preview & Questions Generation)
@app.post("/api/teacher/exams/generate")
def generate_exam_preview(payload: GenerateExamRequest, user: Dict[str, Any] = Depends(get_current_teacher_user)) -> Dict[str, Any]:
    # Retrieve teacher profile to pre-fill school info if blank
    profile = db.get_user_profile(str(user["id"])) or {}
    school_name = (payload.school_name or "").strip() or str(profile.get("school_name", "")) or "EDUTEST ACADEMY"
    school_logo = (payload.school_logo or "").strip() or str(profile.get("school_logo", ""))

    exam_content = generate_exam_data(
        title=payload.title or f"{payload.class_name} {payload.subject} Examination",
        class_name=payload.class_name,
        subject=payload.subject,
        exam_type=payload.exam_type,
        chapter_info=payload.chapter_info or "",
        school_name=school_name,
        school_logo=school_logo,
        mcqs_count=payload.mcqs_count,
        short_count=payload.short_questions_count,
        long_count=payload.long_questions_count,
    )

    return {"success": True, "exam": exam_content}


# 7. Save Generated Exam
@app.post("/api/teacher/exams/save")
def save_generated_exam(payload: SaveExamRequest, user: Dict[str, Any] = Depends(get_current_teacher_user)) -> Dict[str, Any]:
    exam_id = db.save_exam(str(user["id"]), payload.model_dump())
    db.add_activity_log(
        str(user["id"]),
        action="Generated & Saved Exam Paper",
        category="generate-exam",
        details=f"Saved test '{payload.title}' ({payload.class_name} - {payload.subject}).",
    )
    db.create_user_notification(
        str(user["id"]),
        title=f"Exam Generated: {payload.title}",
        message=f"{payload.class_name} ({payload.subject}) exam saved with {payload.total_marks} total marks.",
        notif_type="exam",
        link="/teacher/my-exams",
    )
    return {
        "success": True,
        "exam_id": exam_id,
        "message": "Exam paper saved successfully to My Exams!",
    }


# 8. My Exams CRUD
@app.get("/api/teacher/exams")
def list_teacher_exams(user: Dict[str, Any] = Depends(get_current_teacher_user)) -> Dict[str, Any]:
    exams = db.get_exams(str(user["id"]))
    return {"success": True, "exams": exams}


@app.get("/api/teacher/exams/{exam_id}")
def get_single_exam(exam_id: str, user: Dict[str, Any] = Depends(get_current_teacher_user)) -> Dict[str, Any]:
    exam = db.get_exam_by_id(exam_id, str(user["id"]))
    if not exam:
        raise HTTPException(status_code=404, detail="Exam not found.")
    return {"success": True, "exam": exam}


@app.put("/api/teacher/exams/{exam_id}", response_model=MessageResponse)
def update_single_exam(exam_id: str, payload: Dict[str, Any], user: Dict[str, Any] = Depends(get_current_teacher_user)) -> MessageResponse:
    db.update_exam(exam_id, str(user["id"]), payload)
    db.add_activity_log(
        str(user["id"]),
        action="Edited Exam Paper",
        category="my-exams",
        details=f"Modified questions or metadata for exam {exam_id}.",
    )
    return MessageResponse(success=True, message="Exam updated successfully!")


@app.delete("/api/teacher/exams/{exam_id}", response_model=MessageResponse)
def delete_single_exam(exam_id: str, user: Dict[str, Any] = Depends(get_current_teacher_user)) -> MessageResponse:
    db.delete_exam(exam_id, str(user["id"]))
    db.add_activity_log(
        str(user["id"]),
        action="Deleted Exam Paper",
        category="my-exams",
        details=f"Removed exam record {exam_id}.",
    )
    return MessageResponse(success=True, message="Exam deleted successfully.")


# 9. Activity Logs
@app.get("/api/teacher/logs")
def get_logs(category: Optional[str] = None, user: Dict[str, Any] = Depends(get_current_teacher_user)) -> Dict[str, Any]:
    logs = db.get_activity_logs(str(user["id"]), limit=50, category=category)
    return {"success": True, "logs": logs}


# 10. Support Tickets
@app.get("/api/teacher/support")
def get_teacher_support_tickets(user: Dict[str, Any] = Depends(get_current_teacher_user)) -> Dict[str, Any]:
    tickets = db.get_support_tickets(str(user["id"]))
    return {"success": True, "tickets": tickets}


@app.post("/api/teacher/support")
def create_support_ticket_endpoint(payload: CreateTicketRequest, user: Dict[str, Any] = Depends(get_current_teacher_user)) -> Dict[str, Any]:
    # Ticket pattern: TIK- + 6 digit char/number
    chars = string.ascii_uppercase + string.digits
    ticket_id = f"TIK-{''.join(random.choices(chars, k=6))}"

    db.create_support_ticket(
        ticket_id=ticket_id,
        user_id=str(user["id"]),
        name=payload.name,
        email=payload.email,
        subject=payload.subject,
        message=payload.message,
        priority=payload.priority,
        image_data=payload.image_data,
    )

    db.add_activity_log(
        str(user["id"]),
        action=f"Created Support Ticket {ticket_id}",
        category="support",
        details=f"Subject: {payload.subject} (Priority: {payload.priority.upper()}).",
    )

    return {
        "success": True,
        "ticket_id": ticket_id,
        "message": f"Support ticket #{ticket_id} created successfully! Our team will respond shortly.",
    }
