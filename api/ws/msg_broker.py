import time
import logging

from starlette.endpoints import WebSocketEndpoint

from api.lib.agent import find_best_move, is_terminal
from api.lib.board import Board, Direction
from api.ws.connection_manager import ConnectionManager
info = logging.getLogger(__name__).info


async def send_board(websocket, board: Board):
    await websocket.send_json({
        'channel': 'state',
        'state': {
            'size': board.m,
            'grid': board.grid.tolist(),
            'score': board.score,
            'moves': board.moves,
        },
        'status': 'ok',
        'error': '',
        'hintMetrics': {}
    })


class MsgBroker(WebSocketEndpoint):
    encoding = "json"
    manager = ConnectionManager()
    board: Board

    async def on_connect(self, websocket):
        await self.manager.connect(websocket)

    async def on_disconnect(self, websocket, close_code):
        self.manager.disconnect(websocket)

    async def on_receive(self, websocket, data):
        if not isinstance(data, dict) or not data.get('channel'):
            return
        elif data.get('channel') in ('start', 'restart'):
            self.board = Board()
            await send_board(websocket, self.board)

        elif data.get('channel') == 'move':
            if not hasattr(self, 'board'):
                self.board = Board()
            if self.board.move(direction=Direction(data.get('direction'))):
                await send_board(websocket, self.board)
            else:
                if is_terminal(self.board):
                    await websocket.send_json({'channel': 'status', 'message': 'Game Over'})

        elif data.get('channel') == 'hint':
            info(f'Received hint: {data.get("hint")}')
            t0 = time.time()
            if not hasattr(self, 'board'):
                self.board = Board()
            move, boardsSimulated = find_best_move(self.board)
            await websocket.send_json({
                'channel': 'hintMetrics',
                'state': {},
                'status': 'ok',
                'error': '',
                'metrics': {
                    'model': 'expectimax python',
                    'direction': move,
                    'boardsSimulated': boardsSimulated,
                    'depth': 4,
                    'move': self.board.moves + 1,
                    'duration': time.time() - t0,
                }
            })


        else:
            await websocket.send_json({'channel': 'error', 'message': f"Unknown channel: "})
