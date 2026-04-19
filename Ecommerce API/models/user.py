# ============================================================
#  models/user.py
# ============================================================
# TOPICS COVERED:
#   ✅ Python dataclass as a lightweight model
#   ✅ Difference between Model (data storage) and Schema (API I/O)
# ============================================================

from dataclasses import dataclass, field
from datetime import datetime


@dataclass
class User:
    id: int
    name: str
    email: str
    password: str          # In real life: store a bcrypt hash, never plain text
    role: str = "customer" # "customer" | "admin"
    created_at: str = field(default_factory=lambda: datetime.utcnow().isoformat())
