# ============================================================
#  schemas/payment.py
# ============================================================
# TOPICS COVERED:
#   ✅ Literal for allowed string values
# ============================================================

from pydantic import BaseModel, Field
from typing import Literal


class PaymentCreate(BaseModel):
    order_id: int                                       = Field(..., example=1)
    user_id:  int                                       = Field(..., example=1)
    method:   Literal["card", "upi", "wallet"]         = Field(..., example="card")


class PaymentResponse(BaseModel):
    id:             int
    order_id:       int
    user_id:        int
    amount:         float
    method:         str
    status:         str
    transaction_id: str
    created_at:     str

    class Config:
        from_attributes = True
