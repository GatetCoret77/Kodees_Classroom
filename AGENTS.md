# AGENTS.md — Normas para agentes de IA (y humanos)

Kodee Classroom: herramienta low-code para enseñar programación en el aula, pensada para **ordenador**.
Los alumnos arreglan programas con errores, un tutor socrático los guía **sin darles la solución** y el profesor ve los patrones de error de la clase en tiempo real.

Lee este fichero entero antes de tocar código. Si una norma choca con lo que te piden, pregunta antes de saltártela.

## Stack

- **client/**: React 19 + TypeScript + Vite + Tailwind v4 + Blockly + socket.io-client + Auth0 (`@auth0/auth0-react`)
- **server/**: Python 3.10+ · FastAPI + python-socketio + PostgreSQL en Tiger Data (psycopg async) + OpenAI (gestionado con uv)
- **Arranque:** `npm run dev` en la raíz (levanta el servidor en :3001 y el cliente en :5173 con proxy).
- **Contrato de eventos de Socket.IO:** `client/src/types.ts` ⇄ `server/app/models.py`. **Si cambias uno, cambia el otro en el mismo commit.**

## Estructura de carpetas

La idea central: **se organiza por funcionalidad, no por tipo de fichero**. Todo lo de una funcionalidad (UI, lógica, hooks) vive junto, de modo que una persona puede trabajar en ella sin pisar a las demás.

```
KodeeClassroom/
├── AGENTS.md              ← estas normas (CLAUDE.md y .junie/ solo apuntan aquí)
├── README.md              ← cómo arrancar el proyecto
├── package.json           ← scripts de la raíz (dev, build); workspace del cliente
├── .env.example           ← variables necesarias, sin valores reales
├── docs/
│   └── agents.md          ← registro del desarrollo con agentes
│
├── client/src/
│   ├── main.tsx           ← punto de entrada + rutas. Nada más.
│   ├── index.css          ← import de Tailwind y estilos globales mínimos
│   ├── types.ts           ← tipos de dominio + contrato de sockets (espejo de models.py)
│   ├── pages/             ← una por ruta (Home, Teacher, Student). FINAS: componen features
│   ├── features/          ← una carpeta por funcionalidad
│   │   ├── visual-mode/   ←   Blockly + cuadrícula del robot
│   │   │   ├── components/    (RobotGrid.tsx, BlocklyEditor.tsx…)
│   │   │   ├── engine.ts      (lógica pura: ejecutar el programa en la cuadrícula)
│   │   │   └── blocks.ts      (definición de los bloques personalizados)
│   │   ├── tutor/         ←   panel de pistas del alumno
│   │   └── dashboard/     ←   vista del profesor (cuadrícula de alumnos, diagnóstico)
│   ├── components/ui/     ← componentes genéricos SIN lógica de dominio (Button, Card, Modal)
│   ├── hooks/             ← hooks compartidos entre features (useRoom, useSocketEvent)
│   └── lib/               ← utilidades transversales sin UI (socket.ts, api.ts)
│
└── server/
    ├── pyproject.toml / uv.lock
    ├── app/
    │   ├── main.py        ← crea la app y conecta las piezas. Sin lógica.
    │   ├── config.py      ← settings (única fuente de variables de entorno)
    │   ├── db.py          ← pool de conexiones y esquema de PostgreSQL (Tiger Data)
    │   ├── models.py      ← modelos Pydantic compartidos + contrato de sockets
    │   ├── ai.py          ← cliente de OpenAI (solo eso)
    │   ├── auth.py        ← verificación de los tokens de Auth0 del profesor (solo eso)
    │   ├── realtime.py    ← servidor Socket.IO y handlers de eventos (salas, intentos)
    │   ├── routers/       ← endpoints REST, un fichero por recurso (levels.py, rooms.py)
    │   ├── services/      ← lógica de negocio, un fichero por dominio
    │   │                     (tutor.py, diagnosis.py, attempts.py). Aquí vive la parte fija
    │   │                     de los prompts (formato de respuesta y reglas innegociables).
    │   └── data/
    │       ├── levels/    ← definición de niveles en JSON (fuente única: el cliente la pide por API)
    │       └── agents/    ← instrucciones editables de los agentes de IA del producto
    │                         (problem-maker.md, hint-maker.md)
    └── tests/             ← tests de pytest, con la misma estructura que app/
```

### Reglas de ubicación

1. **¿Dónde va esto?**
   - ¿Lo usa una sola funcionalidad? → dentro de `features/<nombre>/`.
   - ¿Lo usan dos o más? → súbelo a `components/ui/`, `hooks/` o `lib/`.
   - **No lo subas por si acaso**: súbelo cuando aparezca el segundo uso.
2. **Las features no se importan entre sí.** Si `dashboard` necesita algo de `tutor`, ese algo se mueve a una carpeta compartida.
3. **Las páginas no contienen lógica**: leen los parámetros de la ruta y montan los componentes de las features.
4. **`components/ui/` no conoce el dominio**: nada de `Student`, `Level` ni de sockets ahí dentro.
5. **Backend en capas:** `routers/` y `realtime.py` (entrada) → `services/` (lógica) → `db.py` y `ai.py` (infraestructura).
   - Los routers y handlers no hacen SQL ni llaman a OpenAI directamente.
   - Los servicios no saben nada de HTTP ni de sockets.
6. **Los datos estáticos** (niveles, ejemplos) van en `server/app/data/` como JSON, nunca escritos a mano dentro del código.
7. **No crees carpetas vacías ni con un solo fichero "para el futuro".** Si una feature cabe en un fichero, es un fichero.
8. **Nombres de ficheros:**
   - en el cliente, los componentes en `PascalCase.tsx`, el resto en `camelCase.ts` y las carpetas en `kebab-case`;
   - en el servidor, todo en `snake_case.py`.
9. **Nada de cajones de sastre** del tipo `utils.ts`, `helpers.py` o `misc/`. Pon a cada fichero el nombre de lo que hace (`formatTime.ts`, `level_loader.py`).

## Principios generales

1. **Simple antes que ingenioso.** Es un hackathon de 24 h: la solución más directa que funcione. Nada de abstracciones "por si acaso".
2. **Cambios pequeños y acotados.** Toca solo lo que pide la tarea. No reformatees ni renombres código ajeno de paso.
3. **Nombres que expliquen.** `studentAttempts`, no `data2`. Funciones con verbo (`buildHint`, `broadcastRoom`). Evita abreviaturas salvo las universales (`id`, `url`).
4. **Funciones cortas, una responsabilidad.** Si pasa de ~40 líneas o necesita un comentario para separar "partes", divídela.
5. **Comentarios para el *porqué*, no para el *qué*.** El código ya dice qué hace.
6. **Sin código muerto.** Nada de bloques comentados, `console.log`/`print` de depuración ni TODOs sin dueño.
7. **Idioma (IMPORTANTE):**
   - **Todo texto que ve el usuario** (alumno o profesor) va en **castellano**: UI, mensajes de error que llegan a la pantalla, terminal, respuestas de reserva y lo que responde la IA.
   - **Los prompts de los agentes de IA** (los `.md` de `server/app/data/agents/` y la parte fija en código) van en **inglés**. El prompt pide a la IA que responda en castellano.
   - El código (identificadores) en **inglés**; los comentarios, en castellano.
8. **No añadas dependencias** sin justificarlo en el resumen del cambio. Primero mira si ya hay algo instalado que sirva.

## Frontend (client/)

- **Componentes funcionales + hooks.** Un componente por fichero. Dónde va cada cosa: ver *Estructura de carpetas*.
- **TypeScript estricto:** prohibido `any`. Tipa las props con `interface XProps`. Los tipos de dominio compartidos van en `src/types.ts`.
- **Estado:** local con `useState` mientras se pueda. Estado global solo si de verdad lo comparten pantallas distintas (Context; nada de Redux).
- **Efectos:** todo `useEffect` que se suscriba (sockets, timers) **debe limpiar** en el return.
- **Socket:** usa siempre la instancia única de `src/lib/socket.ts`. No crees conexiones nuevas en los componentes.
- **Estilos:** solo clases de Tailwind. Nada de CSS suelto salvo en `index.css`. Si una combinación de clases se repite 3 o más veces, extráela a un componente.
- **Diseño para escritorio** (≥1280 px). No hace falta adaptarlo a móvil.
- **Accesibilidad básica:** usa `<button>` para las acciones (no `div` con onClick), pon `alt` en las imágenes y cuida el contraste suficiente.
- **Lógica pura fuera de los componentes:** las reglas del robot, la validación de niveles, etc. van en ficheros `.ts` sin React dentro de su feature (por ejemplo `features/visual-mode/engine.ts`), como funciones puras y fáciles de probar.

## Backend (server/)

- **Capas:** entrada (`routers/`, `realtime.py`) → `services/` → infraestructura (`db.py`, `ai.py`). Ver *Estructura de carpetas*.
- **Type hints en todo** (parámetros y retorno). Los modelos de entrada/salida van con **Pydantic** en `models.py`.
- **Estilo PEP 8**, `snake_case` para funciones y variables, `PascalCase` para clases. Las líneas de 100 caracteres como máximo.
- **Async de verdad:** dentro de los handlers usa `AsyncOpenAI` y nunca llamadas bloqueantes (`time.sleep`, `requests`).
- **Configuración** solo a través de `app/config.py` (`settings`). No leas `os.environ` en otros sitios.
- **SQL:** siempre con parámetros (`%s` o `%(nombre)s`), nunca f-strings con datos del usuario. Las consultas son asíncronas, con el `pool` de `db.py` (`async with pool.connection() as conn`).
- **Errores:** valida en la entrada (Pydantic) y devuelve `HTTPException` con un mensaje claro. No captures `Exception` para silenciarla.
- **Dependencias:** se añaden con `uv add <paquete>`, nunca con `pip install`.

## IA dentro del producto (OpenAI)

- **Toda llamada a OpenAI vive en el backend.** La clave nunca llega al cliente.
- **Los prompts tienen dos partes:**
  - **Instrucciones editables** (rol, nivel, tono, tipos de error, número de pistas…) en `server/app/data/agents/<agente>.md`, cargadas con `load_agent_instructions()`. Cualquiera del equipo puede cambiarlas sin tocar código; se leen en cada petición. Los comentarios `<!-- -->` no se envían a la IA.
  - **Parte fija** como constantes con nombre en el módulo de su dominio (por ejemplo `TEACHER_ASSISTANT_FORMAT`, `HINT_RULES`): el formato de la respuesta que el código necesita y las reglas innegociables. Se añade **después** de las instrucciones editables para que ningún cambio en el `.md` la pueda anular.
  - Nada de strings de prompt enterrados dentro de una función.
- **Idioma:** los prompts, en inglés; la parte fija obliga a que todo lo que leerá el usuario salga en castellano (ver *Principios generales*, punto 7).
- **Usa salida estructurada** (JSON schema o modelos Pydantic) siempre que el resultado lo consuma el código.
- **Regla pedagógica innegociable:** el tutor **nunca da la solución ni el bloque o la línea corregidos**. Da pistas graduadas y hace preguntas. Cualquier prompt nuevo debe respetarlo, y en los agentes que escriben para el alumno debe ir en la parte fija (código), no en el `.md`.
- **La app debe funcionar sin clave** (`settings.ai_enabled == False`), con respuestas de reserva sencillas. Así la demo no depende de la red.
- La clave del hackathon es **solo para la IA del producto**, no para programar.

## Identidad (Auth0)

- **Solo el profesor inicia sesión** (Auth0). Los alumnos entran sin cuenta, con el código de sala y un nombre: son menores y el flujo tiene que ser como un Kahoot. No pidas datos personales a los alumnos.
- **Ser profesor es un permiso de Auth0 (RBAC)**, no basta con tener cuenta: el token tiene que llevar el permiso `teacher` (`VITE_AUTH0_TEACHER_PERMISSION`, la leen el cliente y el servidor). En la API de Auth0 hay que activar *Enable RBAC* y *Add Permissions in the Access Token*, y asignar a cada profesor un rol con ese permiso. Sin él, el servidor responde 403 y el cliente enseña una pantalla propia con un botón para cerrar sesión.
- **Todo lo que hace el profesor se comprueba en el servidor**, no solo en el cliente:
  - las rutas REST del profesor usan la dependencia `require_teacher` (`routers/teacher_auth.py`);
  - los eventos de Socket.IO del profesor comprueban que la sala es suya (`room_access_error` en `realtime.py`). La sala es del primer profesor que entra (tabla `rooms`).
- Cualquier ruta nueva que gaste la clave de OpenAI o muestre datos de la clase **tiene que exigir sesión de profesor**.
- **Modo demo:** si faltan las variables `VITE_AUTH0_*` del `.env`, la app funciona sin login (como sin clave de IA), para que la demo no dependa de la red.

## Seguridad y secretos

- Nunca hagas commit de `.env`, claves, la cadena de conexión de la base de datos, `*.db` ni tokens. Si ves uno en el diff, para y avisa.
- No pegues claves en prompts, logs ni comentarios.

## Git

- **Una rama por funcionalidad:** `feat/visual-mode`, `feat/teacher-dashboard`, `fix/socket-reconnect`.
- **Commits pequeños en imperativo y en inglés:** `Add robot grid renderer`, `Fix hint level reset`.
- **Antes de hacer commit:**
  - `cd client && npx tsc -b`, que debe pasar sin errores;
  - el servidor arranca con `npm run dev:server` sin trazas de error;
  - has probado a mano el flujo que has tocado.
- Mergea a `main` a menudo. Si `main` se rompe, se arregla antes de seguir con lo demás.

## Registro de agentes

Después de cada tarea relevante hecha con un agente, añade una fila a `docs/agents.md` con la hora, la persona, el agente, la tarea y el resultado. Forma parte de la evaluación.
