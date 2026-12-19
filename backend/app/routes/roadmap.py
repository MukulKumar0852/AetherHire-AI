
from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from app.services.roadmap_agent import generate_roadmap
from app.auth.auth_bearer import get_current_user
from app.models.user_model import User

router = APIRouter()


class RoadmapRequest(BaseModel):
    resume_text: str = Field(..., min_length=1, max_length=50000)


@router.post("/generate-roadmap")
async def roadmap(
    request: RoadmapRequest,
    current_user: User = Depends(get_current_user)
):

    response = generate_roadmap(
        request.resume_text
    )

    return {
        "roadmap": response
    }
