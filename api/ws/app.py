from fastapi import FastAPI
from fastapi.responses import HTMLResponse
from starlette.endpoints import HTTPEndpoint
from starlette.routing import WebSocketRoute, Route
from api.ws.msg_broker import MsgBroker


class Greeting(HTTPEndpoint):
    html = """
    <!DOCTYPE html>
    <html>
        <head><title>2048 WS</title></head>
        <body><h1>2048 WebSocket on /ws</h1></body>
    </html>
    """
    async def get(self, request):
        return HTMLResponse(self.html)


routes = [
    Route("/", Greeting),
    WebSocketRoute("/ws", MsgBroker),
]
app = FastAPI(routes=routes)



if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="127.0.0.1", port=8008, reload=True)
