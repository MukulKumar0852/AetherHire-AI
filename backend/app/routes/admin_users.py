from fastapi import APIRouter, Depends, Query, HTTPException, status
from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from app.auth.auth_bearer import get_db, get_admin_user
from app.models.user_model import User
from app.models.analytics_event_model import AnalyticsEvent


router = APIRouter(
    prefix="/admin/users",
    tags=["Admin User Management"]
)


# =========================
# ADMIN: GET ALL USERS
# =========================
@router.get("/")
def get_all_users(
    search: str = Query(default="", max_length=100),
    role: str | None = Query(
        default=None,
        pattern="^(user|admin)$"
    ),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    query = db.query(User)

    search = search.strip()

    if search:
        search_term = f"%{search}%"
        query = query.filter(
            or_(
                User.username.ilike(search_term),
                User.email.ilike(search_term)
            )
        )

    if role:
        query = query.filter(
            func.lower(User.role) == role.lower()
        )

    total_users = query.count()

    users = (
        query
        .order_by(User.id.asc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    return {
        "users": [
            {
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "role": user.role
            }
            for user in users
        ],
        "total": total_users,
        "page": page,
        "page_size": page_size,
        "total_pages": (
            (total_users + page_size - 1) // page_size
        )
    }


# =========================
# ADMIN: DELETE USER
# =========================
@router.delete("/{user_id}")
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):
    user = db.query(User).filter(
        User.id == user_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    # Prevent admin from deleting their own account
    if user.id == admin.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot delete your own admin account."
        )

    # Prevent deletion of the last administrator
    if user.role == "admin":
        admin_count = db.query(User).filter(
            func.lower(User.role) == "admin"
        ).count()

        if admin_count <= 1:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="The last administrator cannot be deleted."
            )

    try:
        # Preserve analytics while removing the user association
        db.query(AnalyticsEvent).filter(
            AnalyticsEvent.user_id == user.id
        ).update(
            {AnalyticsEvent.user_id: None},
            synchronize_session=False
        )

        db.delete(user)
        db.commit()

        return {
            "message": "User deleted successfully.",
            "deleted_user_id": user_id
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to delete user. Please try again."
        )
