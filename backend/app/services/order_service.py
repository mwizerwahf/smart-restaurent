from decimal import Decimal
from typing import List, Optional
from sqlalchemy import select, update
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException, status
from app.models.models import Order, OrderItem, MenuItem, RestaurantTable, OrderStatus, TableStatus
from app.schemas.schemas import OrderCreate
from app.websockets.manager import ws_manager


TAX_RATE = Decimal("0.10")


async def create_order(db: AsyncSession, data: OrderCreate, user_id: Optional[int]) -> Order:
    # Validate table
    table = await db.get(RestaurantTable, data.table_id)
    if not table:
        raise HTTPException(status_code=404, detail="Table not found")

    subtotal = Decimal("0")
    order_items = []

    for item_in in data.items:
        menu_item = await db.get(MenuItem, item_in.menu_item_id)
        if not menu_item or not menu_item.is_available:
            raise HTTPException(status_code=400, detail=f"Item {item_in.menu_item_id} unavailable")
        line_total = menu_item.price * item_in.quantity
        subtotal += line_total
        order_items.append(OrderItem(
            menu_item_id=item_in.menu_item_id,
            quantity=item_in.quantity,
            unit_price=menu_item.price,
            subtotal=line_total,
            notes=item_in.notes,
        ))

    tax = (subtotal * TAX_RATE).quantize(Decimal("0.01"))
    total = subtotal + tax

    order = Order(
        user_id=user_id,
        table_id=data.table_id,
        special_instructions=data.special_instructions,
        subtotal=subtotal,
        tax=tax,
        total=total,
        items=order_items,
    )
    db.add(order)
    await db.flush()

    # Update table status
    await db.execute(
        update(RestaurantTable).where(RestaurantTable.id == data.table_id)
        .values(status=TableStatus.OCCUPIED)
    )

    await db.refresh(order)
    await ws_manager.broadcast_to_role("kitchen", {"event": "new_order", "order_id": order.id})
    await ws_manager.broadcast_to_role("staff", {"event": "new_order", "order_id": order.id})
    return order


async def get_order(db: AsyncSession, order_id: int) -> Order:
    result = await db.execute(
        select(Order).options(selectinload(Order.items)).where(Order.id == order_id)
    )
    order = result.scalar_one_or_none()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order


async def update_order_status(db: AsyncSession, order_id: int, new_status: OrderStatus) -> Order:
    order = await get_order(db, order_id)
    order.status = new_status
    await db.flush()
    await ws_manager.broadcast_to_order(order_id, {"event": "status_update", "status": new_status})
    return order


async def list_active_orders(db: AsyncSession) -> List[Order]:
    result = await db.execute(
        select(Order)
        .options(selectinload(Order.items))
        .where(Order.status.notin_([OrderStatus.DELIVERED, OrderStatus.CANCELLED]))
        .order_by(Order.created_at)
    )
    return result.scalars().all()
