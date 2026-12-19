import os
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

client = Groq(
    api_key=os.getenv("GROQ_API_KEY")
)

def generate_interview_questions(resume_text):

    prompt = f"""
    You are an expert technical interviewer.

    Based on this resume, generate:

    1. HR Interview Questions
    2. Technical Questions
    3. Project-Based Questions

    Resume:
    {resume_text}

    Return response in clean format.
    """

    try:

        response = client.chat.completions.create(
            model="openai/gpt-oss-120b",
            messages=[
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0.7
        )

        content = response.choices[0].message.content

        content = content.replace("**Interview Guide – Mukul Kumar**", "")
        content = content.replace("*Software Development Engineer – Python Backend & Automation*", "")

        return content.strip()

    except Exception as e:

        return f"Error: {str(e)}"