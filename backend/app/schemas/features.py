
from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import date


class CandidateProfileUpdate(BaseModel):
    phone: Optional[str] = None
    location: Optional[str] = None
    education: Optional[str] = None
    skills: Optional[str] = None
    bio: Optional[str] = None


class CandidateProfileResponse(CandidateProfileUpdate):
    id: int
    user_id: int
    resume_path: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class JobCreate(BaseModel):
    title: str
    description: str
    job_type: str
    location: Optional[str] = None
    skills: Optional[str] = None
    eligibility: Optional[str] = None
    deadline: Optional[date] = None


class JobResponse(BaseModel):
    id: int
    recruiter_id: int
    title: str
    description: str
    job_type: str
    location: Optional[str] = None
    skills: Optional[str] = None
    eligibility: Optional[str] = None
    deadline: Optional[date] = None
    status: str

    model_config = ConfigDict(from_attributes=True)

from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime


class ApplicationCreate(BaseModel):
    cover_letter: Optional[str] = None


class ApplicationStatusUpdate(BaseModel):
    status: str


class ApplicationResponse(BaseModel):
    id: int
    job_id: int
    candidate_id: int
    cover_letter: Optional[str] = None
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
