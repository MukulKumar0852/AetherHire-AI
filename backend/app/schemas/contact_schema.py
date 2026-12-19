
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field


# =========================
# CONTACT REQUEST CREATE
# =========================
class ContactRequestCreate(BaseModel):

    name: str = Field(min_length=2, max_length=100)

    email: EmailStr

    request_type: str = Field(min_length=2, max_length=50)

    subject: str = Field(min_length=3, max_length=200)

    message: str = Field(min_length=10, max_length=5000)


# =========================
# CONTACT REQUEST RESPONSE
# =========================
class ContactRequestResponse(BaseModel):

    id: int
    name: str
    email: str
    request_type: str
    subject: str
    message: str
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# =========================
# CONTACT REQUEST STATUS UPDATE
# =========================
class ContactRequestStatusUpdate(BaseModel):

    status: Literal["Pending", "In Progress", "Resolved"]
