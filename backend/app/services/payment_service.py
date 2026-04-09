import stripe
from decimal import Decimal
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException
from app.models.models import Payment, Order, PaymentStatus, PaymentMethod
from app.schemas.schemas import PaymentCreate
from app.core.config import settings

stripe.api_key = settings.STRIPE_SECRET_KEY


async def initiate_payment(db: AsyncSession, data: PaymentCreate, user_id: int) -> dict:
    order = await db.get(Order, data.order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    existing = await db.get(Payment, {"order_id": data.order_id})

    payment = Payment(
        order_id=data.order_id,
        method=data.method,
        amount=order.total,
        currency=data.currency,
        status=PaymentStatus.PENDING,
    )
    db.add(payment)
    await db.flush()

    result = {"payment_id": payment.id, "amount": float(order.total), "currency": data.currency}

    if data.method == PaymentMethod.CARD and settings.STRIPE_SECRET_KEY:
        intent = stripe.PaymentIntent.create(
            amount=int(order.total * 100),
            currency=data.currency.lower(),
            metadata={"order_id": order.id, "payment_id": payment.id},
        )
        payment.provider_ref = intent["id"]
        result["client_secret"] = intent["client_secret"]

    await db.flush()
    return result


async def confirm_payment(db: AsyncSession, payment_id: int) -> Payment:
    payment = await db.get(Payment, payment_id)
    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")
    payment.status = PaymentStatus.COMPLETED
    await db.flush()
    return payment
