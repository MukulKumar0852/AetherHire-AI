from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from app.services.interview_agent import generate_interview_questions
from app.auth.auth_bearer import get_current_user
from app.models.user_model import User
from app.services.analytics_tracker import record_analytics_event


router = APIRouter()


class InterviewRequest(BaseModel):
    resume_text: str = Field(..., min_length=1, max_length=50000)


@router.post("/interview-questions")
async def interview_questions(
    request: InterviewRequest,
    current_user: User = Depends(get_current_user)
):
    response = generate_interview_questions(
        request.resume_text
    )

    # Record successful interview question generation.
    record_analytics_event(
        user_id=current_user.id,
        event_type="interview_questions"
    )

    return {
        "questions": response
    }
