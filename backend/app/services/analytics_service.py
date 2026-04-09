from decimal import Decimal
from datetime import date, timedelta
from sqlalchemy import select, func, cast, Date
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.models import Order, OrderItem, MenuItem, Payment, PaymentStatus, OrderStatus


async def daily_summary(db: AsyncSession, target_date: date) -> dict:
    start = target_date
    end = target_date + timedelta(days=1)

    orders_q = await db.execute(
        select(func.count(Order.id), func.sum(Order.total))
        .where(Order.created_at >= start, Order.created_at < end)
        .where(Order.status != OrderStatus.CANCELLED)
    )
    count, revenue = orders_q.one()
    revenue = revenue or Decimal("0")
    avg = (revenue / count).quantize(Decimal("0.01")) if count else Decimal("0")

    top_q = await db.execute(
        select(MenuItem.name, func.sum(OrderItem.quantity).label("qty"))
        .join(OrderItem, OrderItem.menu_item_id == MenuItem.id)
        .join(Order, Order.id == OrderItem.order_id)
        .where(Order.created_at >= start, Order.created_at < end)
        .group_by(MenuItem.name)
        .order_by(func.sum(OrderItem.quantity).desc())
        .limit(5)
    )
    top_items = [{"name": r.name, "quantity": int(r.qty)} for r in top_q]

    return {
        "date": str(target_date),
        "total_orders": count or 0,
        "total_revenue": revenue,
        "avg_order_value": avg,
        "top_items": top_items,
    }


async def revenue_by_period(db: AsyncSession, days: int = 30) -> list:
    end = date.today() + timedelta(days=1)
    start = date.today() - timedelta(days=days)
    result = await db.execute(
        select(
            cast(Order.created_at, Date).label("day"),
            func.count(Order.id).label("orders"),
            func.sum(Order.total).label("revenue"),
        )
        .where(Order.created_at >= start, Order.created_at < end)
        .where(Order.status != OrderStatus.CANCELLED)
        .group_by(cast(Order.created_at, Date))
        .order_by(cast(Order.created_at, Date))
    )
    return [{"date": str(r.day), "orders": r.orders, "revenue": float(r.revenue or 0)} for r in result]
