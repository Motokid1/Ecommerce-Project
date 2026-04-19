# ============================================================
#  models/order.py
# ============================================================

from dataclasses import dataclass, field
from datetime import datetime
from typing import List


@dataclass
class OrderItem:
    product_id: int
    quantity: int
    unit_price: float


@dataclass
class Order:
    id: int
    user_id: int
    items: List[OrderItem]
    total_amount: float
    status: str = "pending"   # pending | confirmed | shipped | delivered | cancelled
    created_at: str = field(default_factory=lambda: datetime.utcnow().isoformat())
