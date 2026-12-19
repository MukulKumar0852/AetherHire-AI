from groq import Groq
import os

client = Groq(
    api_key=os.getenv("GROQ_API_KEY")
)

def career_chat(message, memory):

    conversation = []

    for msg in memory:

        conversation.append({
            "role": msg["role"],
            "content": msg["content"]
        })

    conversation.append({
        "role": "user",
        "content": message
    })

    response = client.chat.completions.create(

        model="openai/gpt-oss-120b",

        messages=[

            {
                "role": "system",
                "content":
                """
                You are AetherHire AI.

                You help users with:
                - Resume improvement
                - Interview preparation
                - Career guidance
                - Software engineering roadmap
                - AI careers
                - Tech learning
                """
            },

            *conversation
        ]

    )

    return response.choices[0].message.content