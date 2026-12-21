
from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.auth.auth_bearer import get_db, get_admin_user
from app.models.user_model import User
from app.models.analytics_event_model import AnalyticsEvent
from app.models.contact_request_model import ContactRequest


router = APIRouter(
    prefix="/admin/analytics",
    tags=["Admin Analytics"]
)


# =========================
# ADMIN: ANALYTICS OVERVIEW
# =========================
@router.get("/overview")
def get_analytics_overview(
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    now = datetime.utcnow()
    thirty_days_ago = now - timedelta(days=30)

    total_users = db.query(func.count(User.id)).scalar() or 0

    total_registrations = (
        db.query(func.count(AnalyticsEvent.id))
        .filter(AnalyticsEvent.event_type == "user_registered")
        .scalar() or 0
    )

    total_logins = (
        db.query(func.count(AnalyticsEvent.id))
        .filter(AnalyticsEvent.event_type == "user_login")
        .scalar() or 0
    )

    active_users_30d = (
        db.query(func.count(func.distinct(AnalyticsEvent.user_id)))
        .filter(
            AnalyticsEvent.user_id.isnot(None),
            AnalyticsEvent.created_at >= thirty_days_ago
        )
        .scalar() or 0
    )

    total_contacts = (
        db.query(func.count(ContactRequest.id)).scalar() or 0
    )

    pending_contacts = (
        db.query(func.count(ContactRequest.id))
        .filter(func.lower(ContactRequest.status) == "pending")
        .scalar() or 0
    )

    return {
        "total_users": total_users,
        "tracked_registrations": total_registrations,
        "tracked_logins": total_logins,
        "active_users_30d": active_users_30d,
        "total_contact_requests": total_contacts,
        "pending_contact_requests": pending_contacts
    }


# =========================
# ADMIN: FEATURE USAGE
# =========================
@router.get("/usage")
def get_feature_usage(
    days: int = Query(default=7, ge=1, le=90),
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    now = datetime.utcnow()
    start_date = now - timedelta(days=days)

    feature_events = [
        "resume_analysis",
        "chat_interaction",
        "interview_questions",
        "roadmap_generated"
    ]

    events = (
        db.query(AnalyticsEvent)
        .filter(
            AnalyticsEvent.event_type.in_(feature_events),
            AnalyticsEvent.created_at >= start_date
        )
        .order_by(AnalyticsEvent.created_at.asc())
        .all()
    )

    feature_counts = {
        event_type: 0 for event_type in feature_events
    }

    daily_counts = {}

    for event in events:
        feature_counts[event.event_type] += 1

        day = event.created_at.date().isoformat()
        daily_counts[day] = daily_counts.get(day, 0) + 1

    daily_usage = [
        {
            "date": (start_date.date() + timedelta(days=offset)).isoformat(),
            "count": daily_counts.get(
                (start_date.date() + timedelta(days=offset)).isoformat(),
                0
            )
        }
        for offset in range(days + 1)
    ]

    return {
        "period_days": days,
        "total_feature_events": len(events),
        "feature_usage": feature_counts,
        "daily_usage": daily_usage
    }



# =========================
# ADMIN: RECENT ACTIVITY
# =========================
@router.get("/activity")
def get_recent_activity(
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    events = (
        db.query(AnalyticsEvent, User.username)
        .outerjoin(
            User,
            AnalyticsEvent.user_id == User.id
        )
        .order_by(AnalyticsEvent.created_at.desc())
        .limit(limit)
        .all()
    )

    return {
        "activities": [
            {
                "id": event.id,
                "user_id": event.user_id,
                "username": username or "Unknown User",
                "event_type": event.event_type,
                "created_at": event.created_at
            }
            for event, username in events
        ]
    }
