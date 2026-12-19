
# Store chat history separately for each user.
chat_memories = {}


def save_message(user_id: int, role: str, content: str):
    if user_id not in chat_memories:
        chat_memories[user_id] = []

    chat_memories[user_id].append({
        "role": role,
        "content": content
    })

    # Keep only the latest 10 messages per user.
    chat_memories[user_id] = chat_memories[user_id][-10:]


def get_memory(user_id: int):
    return list(chat_memories.get(user_id, []))
