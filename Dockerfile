# Stage 1: Build Frontend
FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend

# Copy package files and install dependencies
COPY frontend/package.json frontend/package-lock.json* ./
RUN npm ci

# Copy the rest of the frontend code and build
COPY frontend/ ./
RUN npm run build

# Stage 2: Build Backend
FROM mcr.microsoft.com/dotnet/sdk:10.0-alpine AS backend-builder
WORKDIR /app/backend

# Copy csproj files for all backend projects to preserve dependency structure during restore
COPY backend/src/FormAcces.Api/*.csproj ./src/FormAcces.Api/
COPY backend/src/FormAcces.Application/*.csproj ./src/FormAcces.Application/
COPY backend/src/FormAcces.Infrastructure/*.csproj ./src/FormAcces.Infrastructure/
RUN dotnet restore ./src/FormAcces.Api/FormAcces.Api.csproj

# Copy the rest of the backend source code and build
COPY backend/src/ ./src/
RUN dotnet publish ./src/FormAcces.Api/FormAcces.Api.csproj -c Release -o /app/backend/out

# Stage 3: Runtime
FROM mcr.microsoft.com/dotnet/aspnet:10.0-alpine AS runtime

# Install Node.js for Next.js standalone server
RUN apk add --no-cache nodejs

WORKDIR /app

# Copy Frontend built assets
COPY --from=frontend-builder /app/frontend/public ./frontend/public
COPY --from=frontend-builder /app/frontend/.next/standalone ./frontend/
COPY --from=frontend-builder /app/frontend/.next/static ./frontend/.next/static

# Copy Backend built assets
COPY --from=backend-builder /app/backend/out ./backend/

# Create a startup script to run both applications concurrently
RUN echo '#!/bin/sh' > /app/start.sh && \
    echo 'echo "Starting Backend on port 8080..."' >> /app/start.sh && \
    echo 'cd /app/backend && dotnet FormAcces.Api.dll &' >> /app/start.sh && \
    echo 'echo "Starting Frontend on port 3000..."' >> /app/start.sh && \
    echo 'cd /app/frontend && PORT=3000 HOSTNAME="0.0.0.0" node server.js' >> /app/start.sh && \
    chmod +x /app/start.sh

# Expose ports for both frontend and backend
EXPOSE 3000 8080

# Environment variables
ENV ASPNETCORE_HTTP_PORTS=8080
ENV NEXT_PUBLIC_API_URL=http://localhost:8080

CMD ["/app/start.sh"]

