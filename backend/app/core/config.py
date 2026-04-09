from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    APP_NAME: str = "IKORO Resort RMS"
    DEBUG: bool = True
    API_V1_STR: str = "/api/v1"

    # PostgreSQL connection string
    # Format: postgresql+asyncpg://USER:PASSWORD@HOST:PORT/DBNAME
    DATABASE_URL: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/ikoro_rms"

    # Security
    SECRET_KEY: str = "NMh4gMmzPnKHM69koEGEvR3zTOg491Mo_DZNYeDouDw"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # CORS – allow Vite dev server on both common ports
    ALLOWED_ORIGINS: List[str] = ["http://localhost:3000", "http://localhost:5173"]

    # Stripe (optional – leave blank to skip card payments)
    STRIPE_SECRET_KEY: str = ""
    STRIPE_WEBHOOK_SECRET: str = ""

    # Rate limiting
    RATE_LIMIT_PER_MINUTE: int = 120

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
