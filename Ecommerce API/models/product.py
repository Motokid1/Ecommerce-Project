# ============================================================
#  models/product.py
# ============================================================

from dataclasses import dataclass, field
from datetime import datetime


@dataclass
class Product:
    id: int
    name: str
    description: str
    price: float
    stock: int
    category: str
    created_at: str = field(default_factory=lambda: datetime.utcnow().isoformat())
