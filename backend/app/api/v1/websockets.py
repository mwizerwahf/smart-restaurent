from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query
from app.websockets.manager import ws_manager
from app.core.security import decode_token

router = APIRouter(tags=["websockets"])


@router.websocket("/ws/kitchen")
async def kitchen_ws(websocket: WebSocket, token: str = Query(...)):
    payload = decode_token(token)
    if payload.get("role") not in ("kitchen", "staff", "manager", "admin"):
        await websocket.close(code=4003)
        return
    await ws_manager.connect_role(websocket, "kitchen")
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket)


@router.websocket("/ws/staff")
async def staff_ws(websocket: WebSocket, token: str = Query(...)):
    payload = decode_token(token)
    if payload.get("role") not in ("staff", "manager", "admin"):
        await websocket.close(code=4003)
        return
    await ws_manager.connect_role(websocket, "staff")
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket)


@router.websocket("/ws/order/{order_id}")
async def order_ws(websocket: WebSocket, order_id: int):
    await ws_manager.connect_order(websocket, order_id)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket)
