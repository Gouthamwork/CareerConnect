
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User, Job, RecruiterProfile
from app.routers.auth import get_current_user

router = APIRouter(prefix="/admin", tags=["Admin Management"])


def admin_only(user=Depends(get_current_user)):
    if user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return user


@router.get("/users")
def get_users(db: Session = Depends(get_db), admin=Depends(admin_only)):
    users = db.query(User).all()
    return [
        {
            "id": u.id,
            "name": u.full_name,
            "email": u.email,
            "role": u.role,
            "is_active": u.is_active
        }
        for u in users
    ]


@router.get("/jobs/pending")
def pending_jobs(db: Session = Depends(get_db), admin=Depends(admin_only)):
    jobs = db.query(Job).filter(Job.status == "pending").all()
    return [
        {
            "id": j.id,
            "title": j.title,
            "description": j.description,
            "job_type": j.job_type,
            "location": j.location,
            "recruiter_id": j.recruiter_id
        }
        for j in jobs
    ]


@router.patch("/jobs/{job_id}/status")
def update_job_status(
    job_id: int,
    status: str,
    db: Session = Depends(get_db),
    admin=Depends(admin_only)
):
    if status not in ["approved", "rejected"]:
        raise HTTPException(status_code=400, detail="Status must be approved or rejected")

    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    job.status = status
    db.commit()
    db.refresh(job)
    return {"message": "Job status updated", "job_id": job.id, "status": job.status}


@router.get("/recruiters/pending")
def pending_recruiters(db: Session = Depends(get_db), admin=Depends(admin_only)):
    recruiters = db.query(RecruiterProfile).filter(
        RecruiterProfile.verification_status == "pending"
    ).all()

    return [
        {
            "id": r.id,
            "user_id": r.user_id,
            "company_name": r.company_name,
            "website": r.website,
            "verification_status": r.verification_status
        }
        for r in recruiters
    ]


@router.patch("/recruiters/{recruiter_id}/verification")
def update_recruiter_verification(
    recruiter_id: int,
    status: str,
    db: Session = Depends(get_db),
    admin=Depends(admin_only)
):
    if status not in ["verified", "rejected"]:
        raise HTTPException(status_code=400, detail="Status must be verified or rejected")

    recruiter = db.query(RecruiterProfile).filter(
        RecruiterProfile.id == recruiter_id
    ).first()

    if not recruiter:
        raise HTTPException(status_code=404, detail="Recruiter not found")

    recruiter.verification_status = status
    db.commit()
    db.refresh(recruiter)

    return {
        "message": "Recruiter verification updated",
        "recruiter_id": recruiter.id,
        "status": recruiter.verification_status
    }
