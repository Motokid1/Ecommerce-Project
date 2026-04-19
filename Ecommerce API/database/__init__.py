# ============================================================
#  database/db.py  –  In-memory "database"
# ============================================================
# TOPICS COVERED:
#   ✅ Shared mutable state (simple dict acting as a DB)
#   ✅ How FastAPI shares state across modules (module-level singleton)
#
# In a real app you'd use SQLAlchemy + PostgreSQL / SQLite.
# We use a plain dict here so you can focus on FastAPI concepts,
# not database setup.
# ============================================================

# One big dict holds everything.
# Keys: "users", "products", "orders", "payments", "counters"
db: dict = {}
