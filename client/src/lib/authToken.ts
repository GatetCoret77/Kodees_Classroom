// Token de Auth0 del profesor para las llamadas al servidor. Lo registra la página del profesor
// cuando ha iniciado sesión; así lib/ no depende de React ni del SDK de Auth0.

type TokenProvider = () => Promise<string | undefined>

let tokenProvider: TokenProvider | null = null

// El SDK de Auth0 a veces se queda esperando para siempre (p. ej. un bloqueo que otra pestaña no
// ha soltado al renovar la sesión). Con un límite, la pantalla muestra el error en vez de colgarse.
const TOKEN_TIMEOUT_MS = 10_000
const TOKEN_TIMEOUT_MESSAGE =
  'No se ha podido obtener tu sesión de Auth0 (tiempo agotado). Cierra la sesión y vuelve a entrar.'

function withTimeout<T>(promise: Promise<T>, ms: number, message: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(message)), ms)
    promise.then(
      (value) => {
        clearTimeout(timer)
        resolve(value)
      },
      (error: unknown) => {
        clearTimeout(timer)
        reject(error)
      },
    )
  })
}

export function setTokenProvider(provider: TokenProvider | null): void {
  tokenProvider = provider
}

export async function getAuthToken(): Promise<string | null> {
  if (!tokenProvider) return null
  return (await withTimeout(tokenProvider(), TOKEN_TIMEOUT_MS, TOKEN_TIMEOUT_MESSAGE)) ?? null
}

/** Cabecera Authorization para las rutas /api/teacher (vacía si no hay sesión). */
export async function authHeaders(): Promise<Record<string, string>> {
  const token = await getAuthToken()
  return token ? { Authorization: `Bearer ${token}` } : {}
}
