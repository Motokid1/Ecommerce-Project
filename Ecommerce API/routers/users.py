# ============================================================
#  routers/users.py
# ============================================================
# TOPICS COVERED:
#   ✅ APIRouter – modular routing
#   ✅ Path parameters  GET /users/{user_id}
#   ✅ Query parameters GET /users?role=admin&skip=0&limit=10
#   ✅ Request body     POST /users  (UserCreate schema)
#   ✅ HTTP status codes (201 Created, 404 Not Found, 400 Bad Request)
#   ✅ HTTPException
#   ✅ Response model   (response_model=UserResponse hides password)
#   ✅ PUT vs PATCH     (full replace vs partial update)
#   ✅ DELETE endpoint
# ============================================================

from fastapi import APIRouter, HTTPException, status, Query
from typing import List, Optional

from database import db
from models.user import User
from schemas.user import UserCreate, UserUpdate, UserResponse, LoginRequest

router = APIRouter()


# ── Helper ────────────────────────────────────────────────────
def find_user(user_id: int) -> User:
    for u in db["users"]:
        if u.id == user_id:
            return u
    raise HTTPException(status_code=404, detail=f"User {user_id} not found")


def next_id(key: str) -> int:
    db["counters"][key] += 1
    return db["counters"][key]


# ── GET /users  (list with optional filtering & pagination) ───
@router.get("/", response_model=List[UserResponse])
def list_users(
    role:  Optional[str] = Query(None, description="Filter by role: customer | admin"),
    skip:  int           = Query(0,    ge=0,  description="Records to skip"),
    limit: int           = Query(10,   ge=1, le=100, description="Max records to return"),
):
    """
    Query parameters demo:
    - /users              → all users (up to 10)
    - /users?role=admin   → only admins
    - /users?skip=5&limit=2
    """
    users = db["users"]
    if role:
        users = [u for u in users if u.role == role]
    return users[skip : skip + limit]


# ── GET /users/{user_id}  (path parameter) ────────────────────
@router.get("/{user_id}", response_model=UserResponse)
def get_user(user_id: int):
    """Path parameter demo: user_id is extracted from the URL."""
    return find_user(user_id)


# ── POST /users  (create) ─────────────────────────────────────
@router.post("/", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def create_user(payload: UserCreate):
    """
    Request body demo.
    status_code=201 means "resource was created" (more precise than 200).
    """
    # Check duplicate email
    if any(u.email == payload.email for u in db["users"]):
        raise HTTPException(status_code=400, detail="Email already registered")

    new_user = User(
        id       = next_id("users"),
        name     = payload.name,
        email    = payload.email,
        password = payload.password,   # real app: hash with bcrypt
        role     = payload.role,
    )
    db["users"].append(new_user)
    return new_user


# ── PUT /users/{user_id}  (full update) ───────────────────────
@router.put("/{user_id}", response_model=UserResponse)
def update_user(user_id: int, payload: UserUpdate):
    """PUT = full update. Missing fields keep their old value here for simplicity."""
    user = find_user(user_id)
    if payload.name:  user.name  = payload.name
    if payload.email: user.email = payload.email
    return user


# ── DELETE /users/{user_id} ───────────────────────────────────
@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(user_id: int):
    """204 No Content = success, but nothing to return."""
    user = find_user(user_id)
    db["users"].remove(user)


# ── POST /users/login  (simple auth simulation) ───────────────
@router.post("/login", tags=["Auth"])
def login(payload: LoginRequest):
    """
    Simulated login – no real JWT here, just shows the pattern.
    In production: verify bcrypt hash, return a signed JWT token.
    """
    user = next((u for u in db["users"] if u.email == payload.email), None)
    if not user or user.password != payload.password:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return {
        "message": "Login successful",
        "user_id": user.id,
        "name":    user.name,
        "role":    user.role,
        "token":   f"fake-jwt-token-for-user-{user.id}",   # ← replace with real JWT
    }
