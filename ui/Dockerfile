# UI Dockerfile
# Stage 1: build the React app with Vite
FROM node:20-alpine AS build
WORKDIR /app

# System deps commonly needed for Alpine builds (lightweight)
RUN apk add --no-cache libc6-compat

# Copy package files and install deps
COPY package*.json ./
# Faster, quieter install; ensures devDependencies are present for the build
RUN npm ci --no-audit --no-fund

# Copy the rest of the sources
COPY . .

# Build argument to feed WS endpoint to Vite at build time
ARG VITE_URL_WS=ws://localhost:8008/ws
ENV VITE_URL_WS=${VITE_URL_WS}

# Optional: avoid CI treating warnings as fatal in some toolchains
# ENV CI=false

# Build static assets with verbose output to see errors
RUN npm run build --verbose

# Stage 2: serve static build via nginx
FROM nginx:alpine

# Copy build output to nginx html dir
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80