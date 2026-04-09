from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import get_db
from app.models.models import RestaurantTable
from app.schemas.schemas import TableCreate, TableOut
from app.core.security import require_roles

router = APIRouter(prefix="/tables", tags=["tables"])


def _generate_qr(table_number: str) -> str:
    try:
        import qrcode
        import io
        import base64
        url = f"http://localhost:3000/menu?table={table_number}"
        img = qrcode.make(url)
        buf = io.BytesIO()
        img.save(buf, format="PNG")
        return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode()
    except ImportError:
        return f"http://localhost:3000/menu?table={table_number}"


@router.get("", response_model=List[TableOut])
async def list_tables(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(RestaurantTable).order_by(RestaurantTable.table_number))
    return result.scalars().all()


@router.post("", response_model=TableOut, status_code=201)
async def create_table(
    data: TableCreate,
    db: AsyncSession = Depends(get_db),
    _=Depends(require_roles("admin", "manager")),
):
    qr = _generate_qr(data.table_number)
    table = RestaurantTable(**data.model_dump(), qr_code=qr)
    db.add(table)
    await db.flush()
    await db.refresh(table)
    return table


@router.patch("/{table_id}/status")
async def update_table_status(
    table_id: int,
    status: str,
    db: AsyncSession = Depends(get_db),
    _=Depends(require_roles("admin", "manager", "staff")),
):
    table = await db.get(RestaurantTable, table_id)
    if not table:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Table not found")
    from app.models.models import TableStatus
    table.status = TableStatus(status)
    await db.flush()
    return {"id": table.id, "status": table.status}
