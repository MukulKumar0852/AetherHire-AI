import os
import tempfile

from fastapi import (
    APIRouter,
    UploadFile,
    File,
    Form,
    Depends,
    HTTPException,
    status
)

from app.auth.auth_bearer import get_current_user
from app.models.user_model import User
from app.utils.resume_parser import extract_text_from_pdf
from app.services.ai_analyzer import analyze_resume
from app.services.analytics_tracker import record_analytics_event


router = APIRouter()

MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB


@router.post("/upload-resume")
async def upload_resume(
    file: UploadFile = File(...),
    job_description: str = Form(...),
    current_user: User = Depends(get_current_user)
):

    # Validate filename
    if not file.filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No file selected"
        )

    # Validate PDF extension
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF files are allowed"
        )

    # Validate PDF content type
    if file.content_type != "application/pdf":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file type. Please upload a PDF."
        )

    temp_path = None

    try:
        # Create a secure temporary file with a random filename
        with tempfile.NamedTemporaryFile(
            mode="wb",
            suffix=".pdf",
            delete=False
        ) as temp_file:

            temp_path = temp_file.name
            file_size = 0

            while True:
                chunk = await file.read(1024 * 1024)

                if not chunk:
                    break

                file_size += len(chunk)

                if file_size > MAX_FILE_SIZE:
                    raise HTTPException(
                        status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                        detail="Resume file must not exceed 5 MB"
                    )

                temp_file.write(chunk)

        # Verify PDF signature
        with open(temp_path, "rb") as pdf_file:
            if not pdf_file.read(5).startswith(b"%PDF-"):
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Invalid PDF file"
                )

        # Extract resume text
        extracted_text = extract_text_from_pdf(temp_path)

        if not extracted_text or not extracted_text.strip():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Could not extract text from this PDF"
            )

        # AI Analysis
        ai_analysis = analyze_resume(
            extracted_text,
            job_description
        )

        # Record successful resume analysis
        record_analytics_event(
            user_id=current_user.id,
            event_type="resume_analysis"
        )

        return {
            "filename": "resume.pdf",
            "resume_text": extracted_text,
            "ai_analysis": ai_analysis
        }

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Resume analysis failed. Please try another PDF."
        )

    finally:
        # Always remove temporary uploaded file
        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)

        await file.close()
