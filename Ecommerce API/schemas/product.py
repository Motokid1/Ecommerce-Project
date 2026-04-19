# ============================================================
#  schemas/product.py
# ============================================================
# TOPICS COVERED:
#   ✅ Numeric validation with gt (greater-than) / ge (>=)
#   ✅ String length constraints
# ============================================================

from pydantic import BaseModel, Field
from typing import Optional


class ProductCreate(BaseModel):
    name:        str   = Field(..., min_length=2, max_length=100, example="Laptop Pro")
    description: str   = Field(..., max_length=500,               example="Fast laptop")
    price:       float = Field(..., gt=0,                         example=999.99)
    stock:       int   = Field(..., ge=0,                         example=10)
    category:    str   = Field(...,                               example="Electronics")


class ProductUpdate(BaseModel):
    name:        Optional[str]   = None
    description: Optional[str]   = None
    price:       Optional[float] = Field(None, gt=0)
    stock:       Optional[int]   = Field(None, ge=0)
    category:    Optional[str]   = None


class ProductResponse(BaseModel):
    id:          int
    name:        str
    description: str
    price:       float
    stock:       int
    category:    str
    created_at:  str

    class Config:
        from_attributes = True
