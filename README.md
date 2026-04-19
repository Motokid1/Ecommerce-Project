# ⚡ E-Commerce API — FastAPI + React

A beginner-friendly project covering **every core FastAPI concept** end-to-end.

---

## 🗂 Project Structure

```
ecommerce-api/
├── backend/                   ← FastAPI
│   ├── main.py                ← App, CORS, routers, lifespan
│   ├── requirements.txt
│   ├── database/
│   │   └── __init__.py        ← In-memory dict "database"
│   ├── models/                ← Python dataclasses (storage layer)
│   │   ├── user.py
│   │   ├── product.py
│   │   ├── order.py
│   │   └── payment.py
│   ├── schemas/               ← Pydantic models (request/response validation)
│   │   ├── user.py
│   │   ├── product.py
│   │   ├── order.py
│   │   └── payment.py
│   └── routers/               ← One file per resource
│       ├── users.py
│       ├── products.py
│       ├── orders.py
│       └── payments.py
│
└── frontend/                  ← React + Vite
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx            ← Sidebar layout + tab routing
        ├── index.css
        ├── api/
        │   ├── client.js      ← Axios instance
        │   └── index.js       ← All API functions
        ├── components/
        │   └── ui.jsx         ← Card, Badge, Btn, Field, etc.
        └── pages/
            ├── DashboardPage.jsx
            ├── ProductsPage.jsx
            ├── UsersPage.jsx
            ├── OrdersPage.jsx
            └── PaymentsPage.jsx
```

---

## 🚀 Quick Start

### 1 — Backend

```bash
cd ecommerce-api/backend

# Create virtual environment (recommended)
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the server
uvicorn main:app --reload
```

Backend runs at → **http://localhost:8000**
Interactive docs → **http://localhost:8000/docs**

---

### 2 — Frontend

```bash
cd ecommerce-api/frontend

npm install
npm run dev
```

Frontend runs at → **http://localhost:5173**

---

## 📚 FastAPI Concepts Covered

| Concept | Where |
|---------|-------|
| `FastAPI()` app creation | `main.py` |
| CORS middleware | `main.py` |
| `APIRouter` + `include_router` | `main.py` + every router |
| Lifespan / startup event | `main.py` |
| Path parameters `/users/{id}` | `routers/users.py` |
| Query parameters `?role=admin` | `routers/users.py`, `routers/products.py` |
| Request body (Pydantic) | All routers |
| `response_model` | All routers |
| HTTP status codes 201, 204, 400, 401, 404 | All routers |
| `HTTPException` | All routers |
| PUT (full update) | `routers/users.py` |
| PATCH + `exclude_unset` | `routers/products.py` |
| DELETE | All routers |
| Nested Pydantic models | `schemas/order.py` |
| `Literal` type for enums | `schemas/order.py`, `schemas/payment.py` |
| `Field()` constraints (gt, ge, min_length) | All schemas |
| Business logic in routes | `routers/orders.py` |
| Background Tasks | `routers/payments.py` |
| Dependency Injection `Depends()` | `routers/payments.py` |
| Pagination (skip / limit) | `routers/users.py`, `routers/products.py` |
| Payment simulation (random) | `routers/payments.py` |

---

## 🔑 Sample Credentials (seeded on startup)

| Name    | Email                 | Password    | Role     |
|---------|-----------------------|-------------|----------|
| Alice   | alice@example.com     | hashed_pw1  | admin    |
| Bob     | bob@example.com       | hashed_pw2  | customer |
| Charlie | charlie@example.com   | hashed_pw3  | customer |

> Note: Passwords aren't hashed in this demo. In production, use `bcrypt`.

---

## 🌐 CORS Fix Explained

Without CORS, your browser blocks JavaScript requests from `localhost:5173` to `localhost:8000`.

In `main.py`:
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```
This tells the browser: "Yes, the React app is allowed to call this API."

---

## 📖 Next Steps

- Replace the in-memory dict with **SQLAlchemy + SQLite/PostgreSQL**
- Add real **JWT authentication** with `python-jose`
- Add **password hashing** with `bcrypt`
- Add **file uploads** with `python-multipart`
- Deploy backend on **Railway / Render**, frontend on **Vercel**
