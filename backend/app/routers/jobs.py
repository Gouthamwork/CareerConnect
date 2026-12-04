
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Job
from app.routers.auth import get_current_user
from app.schemas.features import JobCreate, JobResponse

router = APIRouter(
    prefix="/jobs",
    tags=["Jobs and Internships"]
)


# View approved jobs and internships
@router.get("/", response_model=list[JobResponse])
def get_jobs(
    search: str = None,
    location: str = None,
    job_type: str = None,
    db: Session = Depends(get_db),
):
    query = db.query(Job).filter(Job.status == "approved")

    if search:
        query = query.filter(
            Job.title.ilike(f"%{search}%")
        )

    if location:
        query = query.filter(
            Job.location.ilike(f"%{location}%")
        )

    if job_type:
        query = query.filter(
            Job.job_type.ilike(f"%{job_type}%")
        )

    return query.all()


# View recruiter's own job listings
@router.get("/mine", response_model=list[JobResponse])
def get_my_jobs(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    if current_user.role != "recruiter":
        raise HTTPException(
            status_code=403,
            detail="Recruiters only"
        )

    return db.query(Job).filter(
        Job.recruiter_id == current_user.id
    ).all()


# Create a new job or internship
@router.post("/", response_model=JobResponse, status_code=201)
def create_job(
    data: JobCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    if current_user.role != "recruiter":
        raise HTTPException(
            status_code=403,
            detail="Recruiters only"
        )

    new_job = Job(
        recruiter_id=current_user.id,
        **data.model_dump()
    )

    db.add(new_job)
    db.commit()
    db.refresh(new_job)

    return new_job


# View a specific approved job
@router.get("/{job_id}", response_model=JobResponse)
def get_job(
    job_id: int,
    db: Session = Depends(get_db),
):
    job = db.query(Job).filter(
        Job.id == job_id,
        Job.status == "approved"
    ).first()

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job not found"
        )

    return job
