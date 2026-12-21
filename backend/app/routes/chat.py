from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from app.services.chatbot import career_chat
from app.services.memory import save_message, get_memory
from app.auth.auth_bearer import get_current_user
from app.models.user_model import User
from app.services.analytics_tracker import record_analytics_event


router = APIRouter()


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=4000)


@router.post("/chat")
async def chat_ai(
    data: ChatRequest,
    current_user: User = Depends(get_current_user)
):
    # Save the user's message in their own chat history.
    save_message(current_user.id, "user", data.message)

    # Retrieve only this user's chat history.
    memory = get_memory(current_user.id)

    # Generate AI response.
    response = career_chat(data.message, memory)

    # Save the AI response in the same user's history.
    save_message(current_user.id, "assistant", response)

    # Record successful chat interaction.
    record_analytics_event(
        user_id=current_user.id,
        event_type="chat_interaction"
    )

    # Return the updated history.
    updated_memory = get_memory(current_user.id)

    return {
        "response": response,
        "memory": updated_memory
    }
