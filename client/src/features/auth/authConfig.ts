// Configuración de Auth0 desde el .env. Si falta algún valor, la app va en modo demo:
// el profesor no tiene que iniciar sesión (igual que la app funciona sin clave de IA).
const domain = import.meta.env.VITE_AUTH0_DOMAIN ?? ''
const clientId = import.meta.env.VITE_AUTH0_CLIENT_ID ?? ''
const audience = import.meta.env.VITE_AUTH0_AUDIENCE ?? ''

export const auth0Config = domain && clientId && audience ? { domain, clientId, audience } : null
