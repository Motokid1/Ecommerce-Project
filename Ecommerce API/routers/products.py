# ============================================================
#  routers/products.py
# ============================================================
# TOPICS COVERED:
#   ✅ Full CRUD for products
#   ✅ Search via query param  GET /products?search=laptop
#   ✅ Category filter         GET /products?category=Electronics
#   ✅ PATCH for partial update (only change what's sent)
#   ✅ 422 Unprocessable Entity (automatic when Pydantic fails)
# ============================================================

from fastapi import APIRouter, HTTPException, status, Query
from typing import List, Optional

from database import db
from models.product import Product
from schemas.product import ProductCreate, ProductUpdate, ProductResponse

router = APIRouter()


def find_product(product_id: int) -> Product:
    for p in db["products"]:
        if p.id == product_id:
            return p
    raise HTTPException(status_code=404, detail=f"Product {product_id} not found")


def next_id() -> int:
    db["counters"]["products"] += 1
    return db["counters"]["products"]


# ── GET /products ─────────────────────────────────────────────
@router.get("/", response_model=List[ProductResponse])
def list_products(
    search:   Optional[str] = Query(None, description="Search in name/description"),
    category: Optional[str] = Query(None, description="Filter by category"),
    min_price: Optional[float] = Query(None, ge=0),
    max_price: Optional[float] = Query(None, ge=0),
    skip:  int = Query(0,  ge=0),
    limit: int = Query(20, ge=1, le=100),
):
    results = db["products"]

    if search:
        results = [
            p for p in results
            if search.lower() in p.name.lower() or search.lower() in p.description.lower()
        ]
    if category:
        results = [p for p in results if p.category.lower() == category.lower()]
    if min_price is not None:
        results = [p for p in results if p.price >= min_price]
    if max_price is not None:
        results = [p for p in results if p.price <= max_price]

    return results[skip : skip + limit]


# ── GET /products/{product_id} ────────────────────────────────
@router.get("/{product_id}", response_model=ProductResponse)
def get_product(product_id: int):
    return find_product(product_id)


# ── POST /products ────────────────────────────────────────────
@router.post("/", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
def create_product(payload: ProductCreate):
    product = Product(
        id          = next_id(),
        name        = payload.name,
        description = payload.description,
        price       = payload.price,
        stock       = payload.stock,
        category    = payload.category,
    )
    db["products"].append(product)
    return product


# ── PATCH /products/{product_id}  (partial update) ───────────
@router.patch("/{product_id}", response_model=ProductResponse)
def update_product(product_id: int, payload: ProductUpdate):
    """
    PATCH demo: only fields that are sent get updated.
    model_dump(exclude_unset=True) gives us only the fields the client included.
    """
    product = find_product(product_id)
    updates = payload.model_dump(exclude_unset=True)   # Pydantic v2
    for field, value in updates.items():
        setattr(product, field, value)
    return product


# ── DELETE /products/{product_id} ────────────────────────────
@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(product_id: int):
    product = find_product(product_id)
    db["products"].remove(product)


# ── GET /products/categories/all  (bonus: list distinct categories) ─
@router.get("/categories/all", response_model=List[str])
def get_categories():
    """Returns all unique categories in stock."""
    return list({p.category for p in db["products"]})
