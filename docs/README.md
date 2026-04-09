# IKORO Resort – Restaurant Management System
## Windows Setup Guide (No Docker Required)

---

## Prerequisites

Install these two things — that's all you need:

| Tool | Download | Notes |
|------|----------|-------|
| **Python 3.11+** | https://www.python.org/downloads/ | ✅ Check "Add Python to PATH" |
| **Node.js 20 LTS** | https://nodejs.org/ | Use the LTS installer |

---

## First-Time Setup (run once)

Double-click **`setup.bat`** — it will:
1. Create a Python virtual environment in `backend\.venv`
2. Install all Python packages
3. Create the SQLite database (`ikoro_rms.db`) and seed demo data
4. Install all frontend npm packages

---

## Running the App

Double-click **`start.bat`** — it opens two terminal windows:
- **Backend** on `http://localhost:8000`
- **Frontend** on `http://localhost:3000`

Your browser opens automatically. To stop everything, run **`stop.bat`**.

---

## Demo Accounts

| Role    | Email                  | Password     |
|---------|------------------------|--------------|
| Admin   | admin@ikoro.com        | Admin1234    |
| Manager | manager@ikoro.com      | Manager1234  |
| Kitchen | kitchen@ikoro.com      | Kitchen1234  |
| Staff   | staff@ikoro.com        | Staff1234    |
| Guest   | guest@ikoro.com        | Guest1234    |

---

## What Each Role Sees

| Role    | Page after login     | Can do                                          |
|---------|----------------------|-------------------------------------------------|
| Guest   | `/menu`              | Browse menu, add to cart, place order, track it |
| Staff   | `/kitchen`           | See live order queue, advance order status      |
| Kitchen | `/kitchen`           | Same as staff + inventory read                  |
| Manager | `/admin`             | Analytics, menu management, inventory           |
| Admin   | `/admin`             | Everything                                      |

---

## Guest Ordering Flow (no login needed)

1. Open `http://localhost:3000/menu?table=T01`
2. Browse menu, tap **Add** on items
3. Open cart (top-right), tap **Place Order**
4. Track your order live on the confirmation page

---

## Project Structure

```
ikoro-rms/
├── setup.bat          ← Run first (one time)
├── start.bat          ← Run to launch app
├── stop.bat           ← Run to stop app
├── backend/
│   ├── app/
│   │   ├── api/v1/    ← All API routes
│   │   ├── core/      ← Config, JWT security
│   │   ├── db/        ← SQLite session + auto-create tables
│   │   ├── models/    ← SQLAlchemy ORM models
│   │   ├── schemas/   ← Pydantic validation
│   │   ├── services/  ← Business logic
│   │   ├── websockets/← Real-time connection manager
│   │   └── main.py    ← FastAPI entry point
│   ├── seed.py        ← Demo data seeder
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── pages/     ← Login, Menu, OrderTracking, Kitchen, Admin
│       ├── components/← MenuCard, CartDrawer, StatusChip, ProtectedRoute
│       ├── store/     ← Zustand auth + cart state
│       ├── hooks/     ← useWebSocket (auto-reconnect)
│       ├── theme/     ← IKORO gold/charcoal MUI theme
│       └── utils/     ← Axios client with JWT refresh
└── docs/README.md
```

---

## API Documentation

With the backend running, open: **http://localhost:8000/api/docs**

Interactive Swagger UI — you can test every endpoint directly in the browser.

---

## Database

The app uses **SQLite** — a single file `ikoro_rms.db` created automatically in the `backend/` folder. No database server to install or configure.

To reset everything: delete `ikoro_rms.db` and re-run `setup.bat`.

---

## OWASP Top 10 Compliance

- **A01 Broken Access Control** – Role guards on every protected route; JWT role claim verified server-side
- **A02 Cryptographic Failures** – bcrypt password hashing; secrets in `.env`; no plaintext credentials
- **A03 Injection** – SQLAlchemy ORM parameterised queries; Pydantic input validation; bleach HTML sanitisation
- **A04 Insecure Design** – Least-privilege roles; ACID transactions for orders/payments; rate limiting
- **A05 Security Misconfiguration** – Security headers on every response (X-Frame-Options, nosniff, XSS); CORS whitelist
- **A07 Auth Failures** – Short-lived JWTs (60 min); refresh token rotation; active-user check on every request
- **A10 SSRF** – No outbound HTTP from user-supplied URLs
