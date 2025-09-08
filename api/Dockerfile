# Backend Dockerfile
# Build a minimal Python image to run FastAPI + Uvicorn
FROM python:3.11-slim

# Prevents Python from writing .pyc files and enables unbuffered stdout/stderr
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

# Install build deps for numpy then clean up
RUN apt-get update \
    && apt-get install -y --no-install-recommends build-essential \
    && rm -rf /var/lib/apt/lists/*

# Create app directory
WORKDIR /app

RUN pip install --no-cache-dir \
    fastapi \
    "uvicorn[standard]" \
    starlette \
    numpy

# Copy project files
COPY . /app

# Expose WS/API port
EXPOSE 8008

# Default command: run uvicorn serving FastAPI app
CMD ["uvicorn", "api.ws.app:app", "--host", "0.0.0.0", "--port", "8008"]
