# ============================================================
#  schemas/order.py
# ============================================================
# TOPICS COVERED:
#   ✅ Nested Pydantic models (OrderItemIn inside OrderCreate)
#   ✅ Literal type for status enum
# ============================================================

from pydantic import BaseModel, Field
from typing import List, Literal
from typing import Optional


class OrderItemIn(BaseModel):
    product_id: int = Field(..., example=1)
    quantity:   int = Field(..., gt=0, example=2)


class OrderCreate(BaseModel):
    user_id: int             = Field(..., example=1)
    items:   List[OrderItemIn]


class OrderStatusUpdate(BaseModel):
    status: Literal["pending", "confirmed", "shipped", "delivered", "cancelled"]


# ── Response shapes ───────────────────────────────────────────
class OrderItemResponse(BaseModel):
    product_id: int
    quantity:   int
    unit_price: float

    class Config:
        from_attributes = True


class OrderResponse(BaseModel):
    id:           int
    user_id:      int
    items:        List[OrderItemResponse]
    total_amount: float
    status:       str
    created_at:   str

    class Config:
        from_attributes = True
