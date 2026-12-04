
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Application, Job
from app.routers.auth import get_current_user
from app.schemas.features import (
    ApplicationCreate,
    ApplicationStatusUpdate,
    ApplicationResponse,
)

router = APIRouter(
    prefix="/applications",
    tags=["Job Applications"]
)


# Candidate applies for a job or internship
@router.post("/{job_id}", response_model=ApplicationResponse, status_code=201)
def apply_for_job(
    job_id: int,
    data: ApplicationCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    if current_user.role != "candidate":
        raise HTTPException(status_code=403, detail="Candidates only")

    job = db.query(Job).filter(
        Job.id == job_id,
        Job.status == "approved"
    ).first()

    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    existing = db.query(Application).filter(
        Application.job_id == job_id,
        Application.candidate_id == current_user.id
    ).first()

    if existing:
        raise HTTPException(
            status_code=409,
            detail="You have already applied for this job"
        )

    application = Application(
        job_id=job_id,
        candidate_id=current_user.id,
        cover_letter=data.cover_letter,
        status="applied"
    )

    db.add(application)
    db.commit()
    db.refresh(application)

    return application


# Candidate views their applications
@router.get("/my", response_model=list[ApplicationResponse])
def my_applications(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    if current_user.role != "candidate":
        raise HTTPException(status_code=403, detail="Candidates only")

    return db.query(Application).filter(
        Application.candidate_id == current_user.id
    ).all()


# Recruiter views applications for their jobs
@router.get("/received", response_model=list[ApplicationResponse])
def received_applications(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    if current_user.role != "recruiter":
        raise HTTPException(status_code=403, detail="Recruiters only")

    return (
        db.query(Application)
        .join(Job, Application.job_id == Job.id)
        .filter(Job.recruiter_id == current_user.id)
        .all()
    )


# Recruiter updates an application status
@router.patch("/{application_id}/status", response_model=ApplicationResponse)
def update_application_status(
    application_id: int,
    data: ApplicationStatusUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    allowed_statuses = {
        "applied", "reviewing", "shortlisted",
        "rejected", "selected"
    }

    if current_user.role != "recruiter":
        raise HTTPException(status_code=403, detail="Recruiters only")

    if data.status not in allowed_statuses:
        raise HTTPException(status_code=400, detail="Invalid status")

    application = (
        db.query(Application)
        .join(Job, Application.job_id == Job.id)
        .filter(
            Application.id == application_id,
            Job.recruiter_id == current_user.id
        )
        .first()
    )

    if not application:
        raise HTTPException(status_code=404, detail="Application not found")

    application.status = data.status
    db.commit()
    db.refresh(application)

    return application
