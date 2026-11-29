/// <reference types="vite/client" />

// Variables del .env de la raíz que llegan al cliente (solo las VITE_*). No son secretas.
interface ImportMetaEnv {
  readonly VITE_AUTH0_DOMAIN?: string
  readonly VITE_AUTH0_CLIENT_ID?: string
  readonly VITE_AUTH0_AUDIENCE?: string
  readonly VITE_AUTH0_TEACHER_PERMISSION?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
