from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import get_db
from app.models.models import Inventory, MenuItem
from app.schemas.schemas import InventoryUpdate, InventoryOut
from app.core.security import require_roles

router = APIRouter(prefix="/inventory", tags=["inventory"])


@router.get("", response_model=List[InventoryOut])
async def list_inventory(
    db: AsyncSession = Depends(get_db),
    _=Depends(require_roles("admin", "manager", "kitchen")),
):
    result = await db.execute(select(Inventory))
    return result.scalars().all()


@router.get("/low-stock", response_model=List[InventoryOut])
async def low_stock(
    db: AsyncSession = Depends(get_db),
    _=Depends(require_roles("admin", "manager", "kitchen")),
):
    result = await db.execute(
        select(Inventory).where(Inventory.quantity <= Inventory.low_stock_threshold)
    )
    return result.scalars().all()


@router.patch("/{menu_item_id}", response_model=InventoryOut)
async def update_inventory(
    menu_item_id: int,
    data: InventoryUpdate,
    db: AsyncSession = Depends(get_db),
    _=Depends(require_roles("admin", "manager", "kitchen")),
):
    result = await db.execute(select(Inventory).where(Inventory.menu_item_id == menu_item_id))
    inv = result.scalar_one_or_none()
    if not inv:
        inv = Inventory(menu_item_id=menu_item_id)
        db.add(inv)
    for field, value in data.model_dump(exclude_none=True).items():
        setattr(inv, field, value)
    await db.flush()
    await db.refresh(inv)
    return inv
