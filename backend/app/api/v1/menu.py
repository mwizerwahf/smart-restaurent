from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import get_db
from app.models.models import Category, MenuItem
from app.schemas.schemas import CategoryCreate, CategoryOut, MenuItemCreate, MenuItemUpdate, MenuItemOut
from app.core.security import get_current_user, require_roles

router = APIRouter(prefix="/menu", tags=["menu"])


@router.get("/categories", response_model=List[CategoryOut])
async def list_categories(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Category).where(Category.is_active == True).order_by(Category.sort_order))
    return result.scalars().all()


@router.post("/categories", response_model=CategoryOut, status_code=201)
async def create_category(
    data: CategoryCreate,
    db: AsyncSession = Depends(get_db),
    _=Depends(require_roles("admin", "manager")),
):
    cat = Category(**data.model_dump())
    db.add(cat)
    await db.flush()
    await db.refresh(cat)
    return cat


@router.get("/items", response_model=List[MenuItemOut])
async def list_items(category_id: int = None, db: AsyncSession = Depends(get_db)):
    q = select(MenuItem).where(MenuItem.is_available == True)
    if category_id:
        q = q.where(MenuItem.category_id == category_id)
    result = await db.execute(q.order_by(MenuItem.name))
    return result.scalars().all()


@router.post("/items", response_model=MenuItemOut, status_code=201)
async def create_item(
    data: MenuItemCreate,
    db: AsyncSession = Depends(get_db),
    _=Depends(require_roles("admin", "manager")),
):
    item = MenuItem(**data.model_dump())
    db.add(item)
    await db.flush()
    await db.refresh(item)
    return item


@router.patch("/items/{item_id}", response_model=MenuItemOut)
async def update_item(
    item_id: int,
    data: MenuItemUpdate,
    db: AsyncSession = Depends(get_db),
    _=Depends(require_roles("admin", "manager")),
):
    item = await db.get(MenuItem, item_id)
    if not item:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Item not found")
    for field, value in data.model_dump(exclude_none=True).items():
        setattr(item, field, value)
    await db.flush()
    await db.refresh(item)
    return item


@router.delete("/items/{item_id}", status_code=204)
async def delete_item(
    item_id: int,
    db: AsyncSession = Depends(get_db),
    _=Depends(require_roles("admin", "manager")),
):
    item = await db.get(MenuItem, item_id)
    if item:
        item.is_available = False
        await db.flush()
