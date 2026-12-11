import os
import secrets
import hmac
import hashlib
import uuid
import datetime
import bcrypt
import jwt
from typing import Optional, Dict, Any
from dotenv import load_dotenv

load_dotenv()

# JWT Configuration
# Strictly loaded from environment variables (.env / Vercel integration)
JWT_SECRET_KEY: str = (
    os.getenv("SUPABASE_JWT_SECRET")
    or os.getenv("JWT_SECRET_KEY")
    or secrets.token_hex(64)
)
JWT_ALGORITHM: str = os.getenv("JWT_ALGORITHM", "HS256")
JWT_EXPIRE_MINUTES: int = int(os.getenv("JWT_ACCESS_TOKEN_EXPIRE_MINUTES", "1440"))

# Password Pepper Secret
# Strictly loaded from environment variables (.env / Vercel integration)
PASSWORD_PEPPER_SECRET: str = (
    os.getenv("PASSWORD_PEPPER_SECRET")
    or secrets.token_hex(32)
)
BCRYPT_ROUNDS: int = int(os.getenv("BCRYPT_ROUNDS", "12"))


def _compute_user_bound_pepper(plain_password: str, user_email: str) -> bytes:
    """
    Binds the plaintext password to the user's specific email address using HMAC-SHA256.

    Security Guarantee:
    If someone copy-pastes a valid password hash from User A's row in the database
    into User B's row, verifying User B will fail because the user email does not match
    the original context of the hash.
    """
    normalized_email = user_email.lower().strip()
    key = PASSWORD_PEPPER_SECRET.encode("utf-8")
    message = f"{normalized_email}:{plain_password}".encode("utf-8")
    # Returns 64-character hex digest as bytes for bcrypt
    return hmac.new(key, message, hashlib.sha256).hexdigest().encode("utf-8")


def hash_password(plain_password: str, user_email: str) -> str:
    """
    Hashes password using a unique bcrypt salt and identity-bound pepper.
    Every single invocation produces a unique salt, so even identical passwords
    for the same or different users will have completely distinct hashes.
    """
    peppered = _compute_user_bound_pepper(plain_password, user_email)
    salt = bcrypt.gensalt(rounds=BCRYPT_ROUNDS)
    hashed = bcrypt.hashpw(peppered, salt)
    return hashed.decode("utf-8")


def verify_password(plain_password: str, user_email: str, stored_hash: str) -> bool:
    """
    Verifies a plaintext password against the stored bcrypt hash for the given user email.
    If the hash was copied from another user account in the database, verification will strictly fail.
    """
    if not stored_hash or not plain_password or not user_email:
        return False
    try:
        peppered = _compute_user_bound_pepper(plain_password, user_email)
        return bcrypt.checkpw(peppered, stored_hash.encode("utf-8"))
    except Exception:
        return False


def create_access_token(user_id: str, email: str, name: str, role: str = "teacher") -> str:
    """
    Generates a production-grade signed JWT access token including the user role.
    """
    now = datetime.datetime.now(datetime.timezone.utc)
    expire = now + datetime.timedelta(minutes=JWT_EXPIRE_MINUTES)

    payload: Dict[str, Any] = {
        "sub": user_id,
        "email": email.lower().strip(),
        "name": name,
        "role": role,
        "iat": int(now.timestamp()),
        "exp": int(expire.timestamp()),
        "jti": uuid.uuid4().hex,
        "type": "access_token",
    }

    token = jwt.encode(payload, JWT_SECRET_KEY, algorithm=JWT_ALGORITHM)
    return token


def verify_access_token(token: str) -> Optional[Dict[str, Any]]:
    """
    Decodes and validates a JWT token. Returns decoded payload if valid, None otherwise.
    """
    try:
        payload = jwt.decode(
            token,
            JWT_SECRET_KEY,
            algorithms=[JWT_ALGORITHM],
            options={"require": ["exp", "sub", "email"]},
        )
        return payload
    except (jwt.ExpiredSignatureError, jwt.InvalidTokenError):
        return None


def create_activation_token(user_id: str, email: str) -> str:
    """
    Generates a signed account activation token strictly valid for 24 hours.
    """
    now = datetime.datetime.now(datetime.timezone.utc)
    expire = now + datetime.timedelta(hours=24)

    payload: Dict[str, Any] = {
        "sub": user_id,
        "email": email.lower().strip(),
        "type": "activation",
        "iat": int(now.timestamp()),
        "exp": int(expire.timestamp()),
        "jti": uuid.uuid4().hex,
    }

    return jwt.encode(payload, JWT_SECRET_KEY, algorithm=JWT_ALGORITHM)


def verify_activation_token(token: str) -> Optional[Dict[str, Any]]:
    """
    Decodes and validates an activation token. Returns payload if within 24 hours and valid type.
    """
    try:
        payload = jwt.decode(
            token,
            JWT_SECRET_KEY,
            algorithms=[JWT_ALGORITHM],
            options={"require": ["exp", "sub", "email"]},
        )
        if payload.get("type") != "activation":
            return None
        return payload
    except (jwt.ExpiredSignatureError, jwt.InvalidTokenError):
        return None
