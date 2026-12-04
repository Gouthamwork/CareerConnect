
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import os

from app.database import get_db
from app.models import CandidateProfile
from app.routers.auth import get_current_user
from app.services.resume_analyzer import analyze_resume

router = APIRouter(
    prefix="/resume-analysis",
    tags=["AI Resume Analyzer"]
)


@router.get("/analyze")
def analyze_my_resume(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    if current_user.role != "candidate":
        raise HTTPException(
            status_code=403,
            detail="Candidates only"
        )

    profile = db.query(CandidateProfile).filter(
        CandidateProfile.user_id == current_user.id
    ).first()

    if not profile or not profile.resume_path:
        raise HTTPException(
            status_code=404,
            detail="Please upload your resume first"
        )

    if not os.path.isfile(profile.resume_path):
        raise HTTPException(
            status_code=404,
            detail="Resume file not found"
        )

    try:
        result = analyze_resume(profile.resume_path)
        result.pop("extracted_text", None)
        return result

    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Unable to analyze this PDF resume"
        )
