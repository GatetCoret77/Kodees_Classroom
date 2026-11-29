# Imagen de producción: compila el cliente y lo sirve el servidor FastAPI (un único contenedor).

# --- 1. Cliente React ---
FROM node:22-alpine AS client
WORKDIR /build
COPY package.json package-lock.json ./
COPY client/package.json client/
RUN npm ci --workspace client --include-workspace-root=false
COPY client/ client/
# Imágenes compartidas que el cliente importa desde la raíz del proyecto (../assets)
COPY assets/ assets/
# Vite mete las VITE_* dentro del cliente al compilar: tienen que llegar aquí, no al arrancar.
# Vienen del .env del servidor a través de docker-compose.yml (build.args). No son secretas.
ARG VITE_AUTH0_DOMAIN="" VITE_AUTH0_CLIENT_ID="" VITE_AUTH0_AUDIENCE="" VITE_AUTH0_TEACHER_PERMISSION="teacher"
ENV VITE_AUTH0_DOMAIN=$VITE_AUTH0_DOMAIN \
    VITE_AUTH0_CLIENT_ID=$VITE_AUTH0_CLIENT_ID \
    VITE_AUTH0_AUDIENCE=$VITE_AUTH0_AUDIENCE \
    VITE_AUTH0_TEACHER_PERMISSION=$VITE_AUTH0_TEACHER_PERMISSION
RUN npm run build --workspace client

# --- 2. Servidor Python ---
FROM python:3.10-slim
COPY --from=ghcr.io/astral-sh/uv:0.7.13 /uv /usr/local/bin/uv
WORKDIR /app/server
ENV UV_COMPILE_BYTECODE=1 UV_LINK_MODE=copy UV_PROJECT_ENVIRONMENT=/app/.venv
COPY server/pyproject.toml server/uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project
COPY server/app/ app/
COPY --from=client /build/client/dist /app/client/dist

# Los datos están en PostgreSQL (Tiger Data, DATABASE_URL del .env): el contenedor no guarda nada
ENV PATH="/app/.venv/bin:$PATH" \
    STATIC_DIR=/app/client/dist
EXPOSE 3001
# Un solo proceso: el estado de las salas (Socket.IO) vive en memoria
CMD ["uvicorn", "app.main:asgi", "--host", "0.0.0.0", "--port", "3001", "--proxy-headers", "--forwarded-allow-ips", "*"]
