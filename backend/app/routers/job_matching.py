
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import CandidateProfile, Job
from app.routers.auth import get_current_user
from app.services.job_matcher import match_jobs

router = APIRouter(
    prefix="/job-matching",
    tags=["AI Job Matching"]
)


@router.get("/recommendations")
def get_recommendations(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    if current_user.role != "candidate":
        raise HTTPException(
            status_code=403,
            detail="Candidates only"
        )

    profile = db.query(CandidateProfile).filter(
        CandidateProfile.user_id == current_user.id
    ).first()

    if not profile or not profile.skills:
        raise HTTPException(
            status_code=400,
            detail="Please add your skills to your profile first"
        )

    candidate_skills = [
        skill.strip()
        for skill in profile.skills.split(",")
        if skill.strip()
    ]

    jobs = db.query(Job).filter(
        Job.status == "approved"
    ).all()

    results = match_jobs(candidate_skills, jobs)

    return {
        "candidate_id": current_user.id,
        "total_jobs_analyzed": len(jobs),
        "recommendations": results
    }
