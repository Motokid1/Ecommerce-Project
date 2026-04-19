# ============================================================
#  routers/payments.py
# ============================================================
# TOPICS COVERED:
#   ✅ Payment simulation (random success/failure)
#   ✅ Background tasks – FastAPI's built-in async task runner
#   ✅ Dependency Injection basics (get_order_or_404 dependency)
#   ✅ uuid for transaction IDs
# ============================================================

import uuid
import random
from fastapi import APIRouter, HTTPException, status, BackgroundTasks, Depends
from typing import List

from database import db
from models.payment import Payment
from schemas.payment import PaymentCreate, PaymentResponse

router = APIRouter()


# ── Dependency function ───────────────────────────────────────
# Dependency Injection: FastAPI calls this function and passes
# its return value into the route that declares it with Depends().
def get_order_or_404(order_id: int):
    order = next((o for o in db["orders"] if o.id == order_id), None)
    if not order:
        raise HTTPException(status_code=404, detail=f"Order {order_id} not found")
    return order


def next_id() -> int:
    db["counters"]["payments"] += 1
    return db["counters"]["payments"]


# ── Background task helper ────────────────────────────────────
def send_payment_email(user_id: int, amount: float, status: str):
    """
    Simulates sending an email in the background.
    FastAPI runs this AFTER the response is already sent to the client.
    """
    print(f"📧  [BG TASK] Email sent to user {user_id}: payment {status} for ₹{amount}")


# ── POST /payments  (process a payment) ──────────────────────
@router.post("/", response_model=PaymentResponse, status_code=status.HTTP_201_CREATED)
def process_payment(
    payload: PaymentCreate,
    background_tasks: BackgroundTasks,                # inject FastAPI BackgroundTasks
    order = Depends(get_order_or_404),                # Dependency Injection demo
):
    """
    Payment simulation:
      - 80% chance of success
      - 20% chance of failure
    After responding, we fire a background task (email notification).
    """
    # Guard: don't pay twice
    already_paid = any(
        p for p in db["payments"]
        if p.order_id == payload.order_id and p.status == "success"
    )
    if already_paid:
        raise HTTPException(status_code=400, detail="Order is already paid")

    # Order must not be cancelled
    if order.status == "cancelled":
        raise HTTPException(status_code=400, detail="Cannot pay for a cancelled order")

    # Simulate payment gateway (80/20 success rate)
    success = random.random() < 0.8
    txn_id  = str(uuid.uuid4())[:12].upper()

    payment = Payment(
        id             = next_id(),
        order_id       = payload.order_id,
        user_id        = payload.user_id,
        amount         = order.total_amount,
        method         = payload.method,
        status         = "success" if success else "failed",
        transaction_id = txn_id if success else "",
    )
    db["payments"].append(payment)

    # Update order status if payment succeeded
    if success:
        order.status = "confirmed"

    # Background task: send email notification AFTER the response is returned
    background_tasks.add_task(
        send_payment_email, payload.user_id, order.total_amount, payment.status
    )

    return payment


# ── GET /payments ─────────────────────────────────────────────
@router.get("/", response_model=List[PaymentResponse])
def list_payments():
    return db["payments"]


# ── GET /payments/{payment_id} ────────────────────────────────
@router.get("/{payment_id}", response_model=PaymentResponse)
def get_payment(payment_id: int):
    payment = next((p for p in db["payments"] if p.id == payment_id), None)
    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")
    return payment


# ── POST /payments/{payment_id}/refund ───────────────────────
@router.post("/{payment_id}/refund", response_model=PaymentResponse)
def refund_payment(payment_id: int):
    """Simulate a refund."""
    payment = next((p for p in db["payments"] if p.id == payment_id), None)
    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")
    if payment.status != "success":
        raise HTTPException(status_code=400, detail="Only successful payments can be refunded")
    payment.status = "refunded"

    # Also revert order status
    order = next((o for o in db["orders"] if o.id == payment.order_id), None)
    if order:
        order.status = "cancelled"

    return payment
