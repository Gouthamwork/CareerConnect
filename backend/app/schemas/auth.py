from pydantic import BaseModel, EmailStr, Field, model_validator
from typing import Literal, Optional


class RegisterRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    role: Literal["candidate", "recruiter"] = "candidate"
    company_name: Optional[str] = None

    @model_validator(mode="after")
    def validate_recruiter(self):
        if self.role == "recruiter" and not self.company_name:
            raise ValueError("Company name is required for recruiters")
        return self


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    role: str
    is_active: bool

    model_config = {"from_attributes": True}


class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse
