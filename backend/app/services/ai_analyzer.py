
from groq import Groq
import os
import json
import re

from dotenv import load_dotenv

load_dotenv()

client = Groq(
    api_key=os.getenv("GROQ_API_KEY")
)


def analyze_resume(resume_text, job_description):

    prompt = f"""
    Analyze this resume according to the job description.

    Resume:
    {resume_text}

    Job Description:
    {job_description}

    IMPORTANT:
    Return ONLY valid JSON.
    Do not include Markdown code fences or explanations.

    Format:
    {{
      "professional_summary": "text",
      "technical_skills": ["skill1", "skill2"],
      "strengths": ["strength1", "strength2"],
      "missing_skills": ["skill1", "skill2"],
      "ats_score": 8,
      "improvement_suggestions": ["suggestion1", "suggestion2"]
    }}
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
            temperature=0
        )

        result = response.choices[0].message.content

        if not result:
            raise ValueError("Empty AI response")

        # Remove Markdown code fences if returned by the AI.
        result = re.sub(
            r"```(?:json)?\s*|```",
            "",
            result,
            flags=re.IGNORECASE
        ).strip()

        # Parse AI response as JSON.
        parsed_json = json.loads(result)

        if not isinstance(parsed_json, dict):
            raise ValueError("AI response must be a JSON object")

        # Validate required fields.
        required_fields = [
            "professional_summary",
            "technical_skills",
            "strengths",
            "missing_skills",
            "ats_score",
            "improvement_suggestions"
        ]

        for field in required_fields:
            if field not in parsed_json:
                raise ValueError(f"Missing required field: {field}")

        # Ensure list fields have the correct data type.
        list_fields = [
            "technical_skills",
            "strengths",
            "missing_skills",
            "improvement_suggestions"
        ]

        for field in list_fields:
            if not isinstance(parsed_json[field], list):
                raise ValueError(f"Invalid data type for {field}")

        # Ensure ATS score is numeric.
        score = parsed_json["ats_score"]

        if (
            isinstance(score, bool)
            or not isinstance(score, (int, float))
            or not 0 <= score <= 10
        ):
            raise ValueError("Invalid ATS score")

        return parsed_json

    except Exception as e:

        # Do not print resume text or raw AI responses.
        print("Resume Analysis Error:", type(e).__name__)

        return {
            "professional_summary": "Error analyzing resume. Please try again.",
            "technical_skills": [],
            "strengths": [],
            "missing_skills": [],
            "ats_score": 0,
            "improvement_suggestions": []
        }
