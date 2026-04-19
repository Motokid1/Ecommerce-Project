# ============================================================
#  main.py  –  FastAPI E-commerce API  (entry point)
# ============================================================
# TOPICS COVERED IN THIS FILE:
#   ✅ FastAPI app creation
#   ✅ CORS middleware (fixes browser cross-origin errors)
#   ✅ Including routers (modular routing)
#   ✅ Lifespan / startup event (seed data on boot)
#   ✅ Root health-check endpoint
# ============================================================

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Import all routers
from routers import products, orders, users, payments

# Import the in-memory "database" so we can seed it at startup
from database import db


# ── Lifespan (replaces deprecated @app.on_event("startup")) ──────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    """Seed some demo data when the server starts."""
    seed_data()
    print("✅  Demo data seeded – server is ready!")
    yield                       # server runs while we're inside this yield
    print("🛑  Server shutting down.")


# ── Create the FastAPI application ───────────────────────────────────────────
app = FastAPI(
    title="E-Commerce API",
    description="A beginner-friendly FastAPI project covering Products, Orders, Users & Payments",
    version="1.0.0",
    lifespan=lifespan,
)


# ── CORS Middleware ───────────────────────────────────────────────────────────
# This tells the browser: "Yes, JavaScript from http://localhost:5173 (React)
# is allowed to call this server."  Without this you get CORS errors.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],  # React dev servers
    allow_credentials=True,
    allow_methods=["*"],   # GET, POST, PUT, DELETE, PATCH …
    allow_headers=["*"],   # Authorization, Content-Type …
)


# ── Include Routers ───────────────────────────────────────────────────────────
# Each router handles one resource.  The prefix groups all its URLs.
app.include_router(users.router,    prefix="/users",    tags=["Users"])
app.include_router(products.router, prefix="/products", tags=["Products"])
app.include_router(orders.router,   prefix="/orders",   tags=["Orders"])
app.include_router(payments.router, prefix="/payments", tags=["Payments"])


# ── Root endpoint ─────────────────────────────────────────────────────────────
@app.get("/", tags=["Health"])
def root():
    """Simple health-check so you know the API is alive."""
    return {"message": "E-Commerce API is running 🚀", "docs": "/docs"}


# ── Seed helper ───────────────────────────────────────────────────────────────
def seed_data():
    """Populate in-memory DB with demo records."""
    from models.user    import User
    from models.product import Product

    db["users"] = [
        User(id=1, name="Alice",   email="alice@example.com",   password="hashed_pw1", role="admin"),
        User(id=2, name="Bob",     email="bob@example.com",     password="hashed_pw2", role="customer"),
        User(id=3, name="Charlie", email="charlie@example.com", password="hashed_pw3", role="customer"),
    ]

    db["products"] = [
        Product(id=1, name="Laptop Pro",     description="High-performance laptop",   price=999.99, stock=10, category="Electronics"),
        Product(id=2, name="Wireless Mouse", description="Ergonomic wireless mouse",  price=29.99,  stock=50, category="Electronics"),
        Product(id=3, name="Coffee Mug",     description="Ceramic coffee mug 350ml",  price=12.99,  stock=100, category="Kitchen"),
        Product(id=4, name="Notebook",       description="A5 lined notebook 200 pages", price=5.99, stock=200, category="Stationery"),
    ]

    db["orders"]   = []
    db["payments"] = []
    db["counters"] = {"users": 4, "products": 5, "orders": 1, "payments": 1}
