# ============================================================
#  routers/orders.py
# ============================================================
# TOPICS COVERED:
#   ✅ Business logic inside a route (stock check, total calc)
#   ✅ Nested request body (order contains list of items)
#   ✅ PATCH to update just the status field
#   ✅ Filter orders by user_id via query param
# ============================================================

from fastapi import APIRouter, HTTPException, status, Query
from typing import List, Optional

from database import db
from models.order import Order, OrderItem
from schemas.order import OrderCreate, OrderStatusUpdate, OrderResponse

router = APIRouter()


def find_order(order_id: int) -> Order:
    for o in db["orders"]:
        if o.id == order_id:
            return o
    raise HTTPException(status_code=404, detail=f"Order {order_id} not found")


def next_id() -> int:
    db["counters"]["orders"] += 1
    return db["counters"]["orders"]


# ── GET /orders ───────────────────────────────────────────────
@router.get("/", response_model=List[OrderResponse])
def list_orders(
    user_id: Optional[int] = Query(None, description="Filter orders by user"),
    status:  Optional[str] = Query(None, description="Filter by status"),
):
    orders = db["orders"]
    if user_id:
        orders = [o for o in orders if o.user_id == user_id]
    if status:
        orders = [o for o in orders if o.status == status]
    return orders


# ── GET /orders/{order_id} ────────────────────────────────────
@router.get("/{order_id}", response_model=OrderResponse)
def get_order(order_id: int):
    return find_order(order_id)


# ── POST /orders  (place an order) ───────────────────────────
@router.post("/", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
def create_order(payload: OrderCreate):
    """
    Business logic steps:
      1. Validate user exists
      2. For each item: validate product exists, check stock
      3. Calculate total
      4. Deduct stock
      5. Save order
    """
    # 1 – validate user
    user = next((u for u in db["users"] if u.id == payload.user_id), None)
    if not user:
        raise HTTPException(status_code=404, detail=f"User {payload.user_id} not found")

    order_items   = []
    total_amount  = 0.0

    for item_in in payload.items:
        # 2 – validate product & stock
        product = next((p for p in db["products"] if p.id == item_in.product_id), None)
        if not product:
            raise HTTPException(status_code=404, detail=f"Product {item_in.product_id} not found")
        if product.stock < item_in.quantity:
            raise HTTPException(
                status_code=400,
                detail=f"Insufficient stock for '{product.name}'. Available: {product.stock}",
            )

        # 3 – accumulate total
        total_amount += product.price * item_in.quantity

        # 4 – deduct stock (mutates the in-memory product)
        product.stock -= item_in.quantity

        order_items.append(
            OrderItem(
                product_id = item_in.product_id,
                quantity   = item_in.quantity,
                unit_price = product.price,
            )
        )

    # 5 – save order
    order = Order(
        id           = next_id(),
        user_id      = payload.user_id,
        items        = order_items,
        total_amount = round(total_amount, 2),
    )
    db["orders"].append(order)
    return order


# ── PATCH /orders/{order_id}/status ──────────────────────────
@router.patch("/{order_id}/status", response_model=OrderResponse)
def update_order_status(order_id: int, payload: OrderStatusUpdate):
    """Update just the status field – classic PATCH use-case."""
    order = find_order(order_id)
    order.status = payload.status
    return order


# ── DELETE /orders/{order_id}  (cancel) ──────────────────────
@router.delete("/{order_id}", status_code=status.HTTP_204_NO_CONTENT)
def cancel_order(order_id: int):
    order = find_order(order_id)
    if order.status not in ("pending", "confirmed"):
        raise HTTPException(
            status_code=400,
            detail=f"Cannot cancel an order with status '{order.status}'",
        )
    # Restore stock
    for item in order.items:
        product = next((p for p in db["products"] if p.id == item.product_id), None)
        if product:
            product.stock += item.quantity
    db["orders"].remove(order)
