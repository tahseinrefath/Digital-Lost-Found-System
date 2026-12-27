from typing import Optional
from pydantic import BaseModel, Field


class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=150)
    email: str = Field(..., min_length=3, max_length=255)
    password: str = Field(..., min_length=8)
    confirm_password: str


class LoginRequest(BaseModel):
    email: str
    password: str


class LanguageRequest(BaseModel):
    language: str = "en"


class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    created_at: Optional[str] = None
