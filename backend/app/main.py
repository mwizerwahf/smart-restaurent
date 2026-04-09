from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from app.core.config import settings
from app.db.session import init_db
from app.api.v1 import auth, menu, orders, payments, tables, analytics, inventory, websockets

limiter = Limiter(key_func=get_remote_address, default_limits=[f"{settings.RATE_LIMIT_PER_MINUTE}/minute"])


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Auto-create SQLite tables on first run – no Alembic needed locally
    await init_db()
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    lifespan=lifespan,
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["Authorization", "Content-Type"],
)


@app.middleware("http")
async def security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return response


prefix = settings.API_V1_STR
app.include_router(auth.router, prefix=prefix)
app.include_router(menu.router, prefix=prefix)
app.include_router(orders.router, prefix=prefix)
app.include_router(payments.router, prefix=prefix)
app.include_router(tables.router, prefix=prefix)
app.include_router(analytics.router, prefix=prefix)
app.include_router(inventory.router, prefix=prefix)
app.include_router(websockets.router)


@app.get("/health")
async def health():
    return {"status": "ok", "app": settings.APP_NAME}
