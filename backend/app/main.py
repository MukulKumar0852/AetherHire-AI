import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Database
from app.database.db import engine
from app.models.user_model import Base
from app.models.contact_request_model import ContactRequest
from app.models.analytics_event_model import AnalyticsEvent

# Routers
from app.routes.resume import router as resume_router
from app.routes.chat import router as chat_router
from app.routes.interview import router as interview_router
from app.routes.roadmap import router as roadmap_router
from app.routes.auth import router as auth_router
from app.routes.contact import router as contact_router
from app.routes.admin_analytics import router as admin_analytics_router
from app.routes.admin_users import router as admin_users_router


# Create database tables
Base.metadata.create_all(bind=engine)


# FastAPI App
app = FastAPI(
    title="AetherHire AI"
)


# CORS Configuration
# Local development URLs are always allowed.
# Production frontend URLs are configured through FRONTEND_URLS.
production_origins = [
    origin.strip().rstrip("/")
    for origin in os.getenv("FRONTEND_URLS", "").split(",")
    if origin.strip()
]

allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    *production_origins,
]


# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Include Routes
app.include_router(resume_router)
app.include_router(chat_router)
app.include_router(interview_router)
app.include_router(roadmap_router)
app.include_router(auth_router)
app.include_router(contact_router)
app.include_router(admin_analytics_router)
app.include_router(admin_users_router)
