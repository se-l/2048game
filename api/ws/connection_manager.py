import logging
from typing import Dict
from starlette.websockets import WebSocket

logger = logging.getLogger(__name__)

class ConnectionManager:
    _instance = None
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance

    def __init__(self):
        if hasattr(self, 'active_connections'):
            return
        self.active_connections: Dict[WebSocket, int] = {}
        self.subscriptions = {}

    async def connect(self, websocket: WebSocket):
        self.active_connections[websocket] = max(self.active_connections.values(), default=0) + 1
        logger.info(f'Connected client {self.active_connections.get(websocket, "None")}. Total clients: {len(self.active_connections)}')
        await websocket.accept()

    def disconnect(self, websocket: WebSocket):
        logger.info(f'Disconnected client {self.active_connections.get(websocket, "None")}. Total clients: {len(self.active_connections)}')
        del self.active_connections[websocket]
