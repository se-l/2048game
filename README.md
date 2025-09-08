# 2048 Game

Containerized 2048 game with Best-Move-Tip to run locally.

## Run with Docker Compose
This project includes a docker-compose setup with two services:
- backend: FastAPI WebSocket server on port 8008
- ui: React/Vite static site served by nginx on port 8080, connecting to the backend via WebSocket

### Prerequisites
- Docker and Docker Compose installed

### Build and Run (local)
From the repository root:

- Build images and start containers:
  - docker compose up -d --build
- Open the UI in your browser:
  - http://localhost:8080

The UI is built with Vite using the WebSocket endpoint ws://localhost:8008/ws during the image build.

### Example with Docker Hub
1. Log in:
   - docker login
2. Tag images:
   - docker tag game-backend:latest your-dockerhub-user/2048-backend:latest
   - docker tag game-ui:latest your-dockerhub-user/2048-ui:latest
3. Push:
   - docker push your-dockerhub-user/2048-backend:latest
   - docker push your-dockerhub-user/2048-ui:latest

## Notes
- The backend exposes a WebSocket at /ws and serves a simple HTML on root. The UI communicates solely via WebSocket.
- No credentials or external AI services are required; the AI hint is computed locally in Python (expectimax).


