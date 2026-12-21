from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from passlib.context import CryptContext

from app.database.db import SessionLocal
from app.models.user_model import User
from app.schemas.user_schema import (
    UserCreate,
    UserLogin
)

from app.auth.auth_handler import (
    create_access_token
)

from app.services.analytics_tracker import (
    record_analytics_event
)

router = APIRouter()

# Password Hashing
pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)


# Database Dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# =========================
# REGISTER API
# =========================
@router.post("/register")
def register(user: UserCreate, db: Session = Depends(get_db)):

    existing_user = db.query(User).filter(
        User.email == user.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    # Hash the complete validated password
    hashed_password = pwd_context.hash(user.password)

    new_user = User(
        username=user.username,
        email=user.email,
        password=hashed_password
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # Record successful registration
    record_analytics_event(
        user_id=new_user.id,
        event_type="user_registered"
    )

    return {
        "message": "User registered successfully"
    }


# =========================
# LOGIN API
# =========================
@router.post("/login")
def login(user: UserLogin, db: Session = Depends(get_db)):

    existing_user = db.query(User).filter(
        User.email == user.email
    ).first()

    if not existing_user:
        raise HTTPException(
            status_code=400,
            detail="Invalid email or password"
        )

    # Verify the complete validated password
    if not pwd_context.verify(
        user.password,
        existing_user.password
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid email or password"
        )

    token = create_access_token(
        {
            "sub": existing_user.email
        }
    )

    # Record successful login
    record_analytics_event(
        user_id=existing_user.id,
        event_type="user_login"
    )

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "username": existing_user.username,
            "email": existing_user.email
        }
    }
