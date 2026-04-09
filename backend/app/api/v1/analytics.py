from datetime import date
from typing import List
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import get_db
from app.services.analytics_service import daily_summary, revenue_by_period
from app.core.security import require_roles

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/daily")
async def get_daily(
    target_date: date = Query(default=None),
    db: AsyncSession = Depends(get_db),
    _=Depends(require_roles("admin", "manager")),
):
    return await daily_summary(db, target_date or date.today())


@router.get("/revenue")
async def get_revenue(
    days: int = Query(default=30, ge=1, le=365),
    db: AsyncSession = Depends(get_db),
    _=Depends(require_roles("admin", "manager")),
):
    return await revenue_by_period(db, days)
