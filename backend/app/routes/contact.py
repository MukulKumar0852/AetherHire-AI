
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.db import SessionLocal
from app.models.contact_request_model import ContactRequest
from app.models.user_model import User

from app.schemas.contact_schema import (
    ContactRequestCreate,
    ContactRequestResponse,
    ContactRequestStatusUpdate
)

from app.auth.auth_bearer import (
    get_db,
    get_admin_user
)


router = APIRouter(
    prefix="/contact",
    tags=["Contact"]
)


# =========================
# PUBLIC CONTACT FORM API
# =========================
@router.post(
    "/",
    response_model=ContactRequestResponse,
    status_code=status.HTTP_201_CREATED
)
def create_contact_request(
    contact: ContactRequestCreate,
    db: Session = Depends(get_db)
):

    new_request = ContactRequest(
        name=contact.name,
        email=contact.email,
        request_type=contact.request_type,
        subject=contact.subject,
        message=contact.message
    )

    db.add(new_request)
    db.commit()
    db.refresh(new_request)

    return new_request


# =========================
# ADMIN: GET ALL REQUESTS
# =========================
@router.get(
    "/",
    response_model=list[ContactRequestResponse]
)
def get_all_contact_requests(
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):

    requests = db.query(ContactRequest).order_by(
        ContactRequest.created_at.desc()
    ).all()

    return requests


# =========================
# ADMIN: GET SINGLE REQUEST
# =========================
@router.get(
    "/{contact_id}",
    response_model=ContactRequestResponse
)
def get_contact_request(
    contact_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):

    contact = db.query(ContactRequest).filter(
        ContactRequest.id == contact_id
    ).first()

    if not contact:
        raise HTTPException(
            status_code=404,
            detail="Contact request not found"
        )

    return contact


# =========================
# ADMIN: UPDATE REQUEST STATUS
# =========================
@router.patch(
    "/{contact_id}",
    response_model=ContactRequestResponse
)
def update_contact_status(
    contact_id: int,
    data: ContactRequestStatusUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):

    contact = db.query(ContactRequest).filter(
        ContactRequest.id == contact_id
    ).first()

    if not contact:
        raise HTTPException(
            status_code=404,
            detail="Contact request not found"
        )

    contact.status = data.status

    db.commit()
    db.refresh(contact)

    return contact


# =========================
# ADMIN: DELETE REQUEST
# =========================
@router.delete("/{contact_id}")
def delete_contact_request(
    contact_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(get_admin_user)
):

    contact = db.query(ContactRequest).filter(
        ContactRequest.id == contact_id
    ).first()

    if not contact:
        raise HTTPException(
            status_code=404,
            detail="Contact request not found"
        )

    db.delete(contact)
    db.commit()

    return {
        "message": "Contact request deleted successfully"
    }
