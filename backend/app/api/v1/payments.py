from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import get_db
from app.schemas.schemas import PaymentCreate, PaymentOut
from app.services.payment_service import initiate_payment, confirm_payment
from app.core.security import get_current_user

router = APIRouter(prefix="/payments", tags=["payments"])


@router.post("", status_code=201)
async def create_payment(
    data: PaymentCreate,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return await initiate_payment(db, data, current_user.id)


@router.post("/{payment_id}/confirm", response_model=PaymentOut)
async def confirm(
    payment_id: int,
    db: AsyncSession = Depends(get_db),
    _=Depends(get_current_user),
):
    return await confirm_payment(db, payment_id)
