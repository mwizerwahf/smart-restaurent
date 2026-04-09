from typing import List, Optional
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import get_db
from app.schemas.schemas import OrderCreate, OrderOut, OrderStatusUpdate
from app.services.order_service import create_order, get_order, update_order_status, list_active_orders
from app.core.security import get_current_user, require_roles
from app.models.models import User

router = APIRouter(prefix="/orders", tags=["orders"])


@router.post("", response_model=OrderOut, status_code=201)
async def place_order(
    data: OrderCreate,
    db: AsyncSession = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user),
):
    return await create_order(db, data, current_user.id if current_user else None)


@router.get("/active", response_model=List[OrderOut])
async def active_orders(
    db: AsyncSession = Depends(get_db),
    _=Depends(require_roles("staff", "kitchen", "manager", "admin")),
):
    return await list_active_orders(db)


@router.get("/{order_id}", response_model=OrderOut)
async def get_single_order(order_id: int, db: AsyncSession = Depends(get_db)):
    return await get_order(db, order_id)


@router.patch("/{order_id}/status", response_model=OrderOut)
async def change_status(
    order_id: int,
    data: OrderStatusUpdate,
    db: AsyncSession = Depends(get_db),
    _=Depends(require_roles("staff", "kitchen", "manager", "admin")),
):
    return await update_order_status(db, order_id, data.status)
