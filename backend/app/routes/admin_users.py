
from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from app.auth.auth_bearer import get_db, get_admin_user
from app.models.user_model import User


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

    # Search by username or email
    search = search.strip()

    if search:
        search_term = f"%{search}%"

        query = query.filter(
            or_(
                User.username.ilike(search_term),
                User.email.ilike(search_term)
            )
        )

    # Filter by role
    if role:
        query = query.filter(
            func.lower(User.role) == role.lower()
        )

    # Total matching users
    total_users = query.count()

    # Pagination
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
