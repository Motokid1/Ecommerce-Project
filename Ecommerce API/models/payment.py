# ============================================================
#  models/payment.py
# ============================================================

from dataclasses import dataclass, field
from datetime import datetime


@dataclass
class Payment:
    id: int
    order_id: int
    user_id: int
    amount: float
    method: str          # "card" | "upi" | "wallet"
    status: str = "pending"   # pending | success | failed | refunded
    transaction_id: str = ""
    created_at: str = field(default_factory=lambda: datetime.utcnow().isoformat())
