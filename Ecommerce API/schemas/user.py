# ============================================================
#  schemas/user.py  –  Pydantic models (request & response shapes)
# ============================================================
# TOPICS COVERED:
#   ✅ Pydantic BaseModel for request validation
#   ✅ Response schemas (never expose password!)
#   ✅ Field() with description / example (shows up in /docs)
#   ✅ Optional fields with defaults
# ============================================================

from pydantic import BaseModel, EmailStr, Field
from typing import Optional


# ── What the client sends when creating a user ───────────────
class UserCreate(BaseModel):
    name:     str   = Field(..., min_length=2, max_length=50,  example="Alice")
    email:    str   = Field(...,                               example="alice@example.com")
    password: str   = Field(..., min_length=4,                 example="secret123")
    role:     str   = Field("customer",                        example="customer")


# ── What the client sends when updating a user ───────────────
class UserUpdate(BaseModel):
    name:  Optional[str] = Field(None, min_length=2, max_length=50)
    email: Optional[str] = None


# ── What we send BACK to the client (no password!) ───────────
class UserResponse(BaseModel):
    id:         int
    name:       str
    email:      str
    role:       str
    created_at: str

    class Config:
        from_attributes = True   # allows building from ORM / dataclass instances


# ── Login request ─────────────────────────────────────────────
class LoginRequest(BaseModel):
    email:    str = Field(..., example="alice@example.com")
    password: str = Field(..., example="secret123")
