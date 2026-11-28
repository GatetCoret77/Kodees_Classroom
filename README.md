# Kodee Classroom

Herramienta low-code para enseñar programación en el aula (pensada para ordenador). Los alumnos **arreglan** programas con errores (bloques visuales o código), un tutor socrático con IA les guía sin darles la solución y el profesor ve en tiempo real los patrones de error de la clase.

HackEPS 2026 · Reto JetBrains *No code / Low code*.

## Requisitos
- Node 20+ y npm
- Python 3.10+ y [uv](https://docs.astral.sh/uv/)

## Setup

```bash
npm install                 # dependencias del cliente y de la raíz
(cd server && uv sync)      # dependencias de Python
cp .env.example .env        # y pon DATABASE_URL (Tiger Data), OPENAI_API_KEY y las VITE_AUTH0_*
npm run dev                 # arranca el servidor y el cliente
```

- Cliente: http://localhost:5173
- Servidor (FastAPI): http://localhost:3001 · `GET /api/health` · documentación en `/docs`

## Estructura

```
client/   React + Vite + Tailwind + Blockly (UI del alumno y del profesor)
          src/types.ts = contrato de eventos de Socket.IO
server/   FastAPI + python-socketio + PostgreSQL (Tiger Data) + OpenAI
          app/models.py = el mismo contrato en Pydantic (mantener sincronizado)
docs/     agents.md: registro del desarrollo con agentes (JetBrains Air)
```

## Despliegue en Vultr

Un único contenedor (FastAPI sirve la API, Socket.IO y el cliente compilado) con Caddy delante
para el HTTPS. Ficheros: `Dockerfile`, `docker-compose.yml`, `Caddyfile`.

1. **Crear el servidor** en Vultr → *Deploy* → *Cloud Compute*:
   - Imagen: la app **Docker** del Marketplace (Ubuntu 24.04) o **Ubuntu 24.04 LTS**.
   - Plan: **2 GB de RAM** como mínimo (con 1 GB la compilación del cliente se puede quedar sin memoria).
   - Ubicación: **la más cercana a la base de datos**, no a los alumnos (cada acción hace varias
     consultas). Con Tiger en AWS us-east-1, **New York (NJ)**.
   - Sin *Automatic Backups* ni extras (los datos están en Tiger). Créditos: MLH da 100 $.
2. **Entrar** por SSH: `ssh root@IP_DEL_SERVIDOR`
3. **Instalar Docker** (solo con la imagen de Ubuntu sin Docker): `curl -fsSL https://get.docker.com | sh`
4. **Abrir los puertos** (las imágenes de Ubuntu de Vultr traen `ufw` y solo permiten SSH):
   `ufw allow 80,443/tcp`
5. **Descargar el código y configurarlo:**
   ```bash
   git clone https://github.com/GatetCoret77/Kodees_Classroom.git && cd Kodees_Classroom
   cp .env.example .env
   nano .env   # DATABASE_URL, OPENAI_API_KEY, VITE_AUTH0_* y DOMAIN=IP_DEL_SERVIDOR.sslip.io
   ```
   (El repositorio es privado: para clonarlo hace falta una *deploy key*. Sin ella, copiad el
   código con `rsync` desde un ordenador del equipo.)
6. **Auth0:** añadir `https://IP_DEL_SERVIDOR.sslip.io` (con y sin `/` final) a *Allowed Callback
   URLs*, *Allowed Logout URLs* y *Allowed Web Origins* de la aplicación.
7. **Arrancar:** `docker compose up -d --build`
8. Abrir `https://IP_DEL_SERVIDOR.sslip.io`. El primer acceso tarda unos segundos mientras Caddy
   obtiene el certificado.

- **Actualizar:** `git pull && docker compose up -d --build`
- **Ver los logs:** `docker compose logs -f app`
- Los datos están en PostgreSQL (Tiger Data): el servidor se puede destruir sin perder nada.
- **Al acabar, destruid la instancia** (*Destroy*), no la apaguéis: Vultr cobra también las paradas.
- La app ha de ir con **un solo proceso**: el estado de las salas vive en memoria.
