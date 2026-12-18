import asyncio

from fastapi import WebSocket


class ConnectionManager:

    def __init__(self):
        self.active_connections: set[WebSocket] = set()
        self.broadcast_lock = asyncio.Lock()

    async def connect(
        self,
        websocket: WebSocket
    ):
        await websocket.accept()

        self.active_connections.add(websocket)

    def disconnect(
        self,
        websocket: WebSocket
    ):
        self.active_connections.discard(websocket)

    async def broadcast(self, message: dict):

        async with self.broadcast_lock:

            disconnected = []

            for connection in list(
                self.active_connections
            ):

                try:
                    await asyncio.wait_for(
                        connection.send_json(message),
                        timeout=2
                    )

                except Exception:
                    disconnected.append(connection)

            for connection in disconnected:
                self.disconnect(connection)


manager = ConnectionManager()