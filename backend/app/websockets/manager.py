import json
from typing import Dict, Set
from fastapi import WebSocket


class ConnectionManager:
    def __init__(self):
        # role -> set of websockets
        self._role_connections: Dict[str, Set[WebSocket]] = {}
        # order_id -> set of websockets
        self._order_connections: Dict[int, Set[WebSocket]] = {}

    async def connect_role(self, websocket: WebSocket, role: str):
        await websocket.accept()
        self._role_connections.setdefault(role, set()).add(websocket)

    async def connect_order(self, websocket: WebSocket, order_id: int):
        await websocket.accept()
        self._order_connections.setdefault(order_id, set()).add(websocket)

    def disconnect(self, websocket: WebSocket):
        for conns in self._role_connections.values():
            conns.discard(websocket)
        for conns in self._order_connections.values():
            conns.discard(websocket)

    async def broadcast_to_role(self, role: str, data: dict):
        dead = set()
        for ws in self._role_connections.get(role, set()):
            try:
                await ws.send_text(json.dumps(data))
            except Exception:
                dead.add(ws)
        self._role_connections.get(role, set()).difference_update(dead)

    async def broadcast_to_order(self, order_id: int, data: dict):
        dead = set()
        for ws in self._order_connections.get(order_id, set()):
            try:
                await ws.send_text(json.dumps(data))
            except Exception:
                dead.add(ws)
        self._order_connections.get(order_id, set()).difference_update(dead)


ws_manager = ConnectionManager()
