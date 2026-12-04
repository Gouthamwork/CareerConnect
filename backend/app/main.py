
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app import models
from app.routers.auth import router as auth_router
from app.routers.candidate import router as candidate_router
from app.routers.jobs import router as jobs_router
from app.routers.admin import router as admin_router
from app.routers.job_matching import router as job_matching_router
from app.routers.applications import router as applications_router
from app.routers.resume import router as resume_router
from app.routers.resume_analysis import router as resume_analysis_router

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="CareerConnect AI API",
    description="Backend API for jobs, internships and career development.",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(candidate_router)
app.include_router(jobs_router)
app.include_router(admin_router)
app.include_router(job_matching_router)
app.include_router(applications_router)
app.include_router(resume_router)
app.include_router(resume_analysis_router)

@app.get("/")
def home():
    return {
        "message": "Welcome to CareerConnect AI Backend",
        "status": "running"
    }

@app.get("/health")
def health_check():
    return {"status": "healthy"}

@app.get("/database-status")
def database_status():
    return {
        "database": "SQLite",
        "tables": list(Base.metadata.tables.keys()),
        "status": "initialized"
    }
