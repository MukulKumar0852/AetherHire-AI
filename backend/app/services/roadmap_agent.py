
import os
import re

from groq import Groq
from dotenv import load_dotenv

load_dotenv()

client = Groq(
    api_key=os.getenv("GROQ_API_KEY")
)


def clean_roadmap_response(content):
    """
    Clean unwanted introductions and formatting issues
    while preserving the roadmap content.
    """

    if not content:
        return ""

    # Remove everything before the first roadmap heading.
    heading = re.search(
        r"(?im)^\s*#{1,3}\s*1[.)]?\s*Career Roadmap\b",
        content
    )

    if heading:
        content = content[heading.start():]

    # Clean escaped Markdown characters.
    content = re.sub(r"\\(?=[#*_`|])", "", content)

    # Convert HTML line breaks to normal line breaks.
    content = re.sub(
        r"\\?\s*<br\s*/?>",
        "\n",
        content,
        flags=re.IGNORECASE
    )

    return content.strip()


def generate_roadmap(resume_text):

    prompt = f"""
You are an expert AI career mentor and technical career advisor.

Analyze this candidate's resume:

{resume_text}

Create a personalized, realistic and actionable career roadmap.

The candidate is interested in Python backend development,
FastAPI, Django, REST APIs, databases and Generative AI.
Recommend these areas where relevant to the actual resume.

IMPORTANT ACCURACY RULES:

- Use only information supported by the resume.
- Never invent experience, employment duration, projects,
  achievements, certifications or technical skills.
- Do not treat internships or training as full-time employment.
- Mention internships and professional employment separately.
- Do not calculate total experience unless the dates support it.
- Clearly distinguish existing skills from skills to learn.
- Do not describe the candidate as a senior engineer unless
  the resume supports that description.
- Do not claim suggested projects are already completed.
- Keep recommendations suitable for the candidate's actual level.

STRICT DESIGN AND FORMATTING RULES:

- Start directly with ## 1. Career Roadmap.
- Do not include an introduction or greeting.
- Use standard Markdown only.
- DO NOT use Markdown tables anywhere in the response.
- DO NOT use HTML tags, SVG, or backslash-escaped Markdown.
- Use clear headings, short paragraphs and bullet lists.
- Keep paragraphs short and easy to scan.
- Use bold text for important technologies and milestones.
- Separate major sections using horizontal dividers.
- Do not create excessively long bullet points.
- Avoid repeating the same recommendation in multiple sections.
- Return Markdown only.

GENERATE EXACTLY THESE SIX SECTIONS:

## 1. Career Roadmap

Divide the roadmap into four stages:

### 0-6 Months - Immediate Goals
Include:
- Main career goal
- Skills to strengthen
- Suitable job roles
- Three practical milestones

### 6-12 Months - Skill Development
Include:
- Main career goal
- New skills to learn
- Suitable job roles
- Three practical milestones

### 12-24 Months - Career Growth
Include:
- Main career goal
- Technical responsibilities to develop
- Possible job roles
- Three practical milestones

### 24-36 Months - Long-Term Direction
Include:
- Possible specialization tracks
- Skills needed for specialization
- Potential future roles
- Realistic milestones

Finish this section with a short Key Milestones list.

## 2. Skills to Learn

Organize skills under individual headings:

### Python and Backend Development
### API Development and Architecture
### Databases
### Testing and Code Quality
### Security
### Cloud and DevOps
### Generative AI and LLMs
### Communication and Problem Solving

For each category explain:
- What to learn
- Why it matters
- One suitable learning resource

Prioritize the most important skills first.
Do not suggest learning everything simultaneously.

## 3. Technologies to Focus

Group technologies under these headings:

### Primary Technologies
### Database Technologies
### Development and Deployment Tools
### Testing and Security Tools
### AI and GenAI Technologies

For each technology explain its purpose briefly.
Clearly mark technologies to learn first as **Priority**.
Avoid unnecessary alternatives.

## 4. Suggested Projects

Recommend 3-5 portfolio projects.

For every project use this structure:

### Project Name

**Suggested Stack:** List the technologies.

**What You Will Build:** Explain the application.

**Skills You Will Practice:** List practical learning objectives.

**Final Deliverable:** Explain what should be available on GitHub
or in a deployed demo.

Make sure these are suggested future projects, not completed work.

## 5. Interview Preparation Strategy

Organize preparation under:

### Python Interview Preparation
### FastAPI and Django
### REST APIs and HTTP
### SQL and MongoDB
### Data Structures and Algorithms
### Project Explanation
### HR and Behavioral Questions

Include practical activities and measurable weekly goals.
Keep the preparation suitable for junior backend positions.

## 6. 6-Month Learning Plan

Divide the plan into six individual monthly stages.

Use this structure for each month:

### Month 1 - Topic

**Topics to Study**
- List important topics.

**Practical Tasks**
- List exercises and implementation tasks.

**Monthly Milestone**
- Define one measurable result.

**Expected Outcome**
- Explain what the candidate should be able to do.

Continue this format through Month 6.

Finish with:

### Suggested Daily Study Schedule

Provide a realistic 2-3 hour study schedule.

### Important Interview Revision Topics

List the most important topics to revise regularly.

FINAL QUALITY CHECK:

Before returning the response:
- Confirm that all six sections are present.
- Confirm that there are no Markdown tables.
- Confirm that there is no introductory paragraph.
- Confirm that no experience or achievements were invented.
- Confirm that all recommendations are practical and actionable.

Return only the final Markdown roadmap.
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
            temperature=0.5
        )

        content = response.choices[0].message.content

        return clean_roadmap_response(content)

    except Exception as e:

        print("Roadmap Generation Error:", str(e))

        return "Unable to generate your career roadmap. Please try again."
