// Token de Auth0 del profesor para las llamadas al servidor. Lo registra la página del profesor
// cuando ha iniciado sesión; así lib/ no depende de React ni del SDK de Auth0.

type TokenProvider = () => Promise<string | undefined>

let tokenProvider: TokenProvider | null = null

export function setTokenProvider(provider: TokenProvider | null): void {
  tokenProvider = provider
}

export async function getAuthToken(): Promise<string | null> {
  return tokenProvider ? ((await tokenProvider()) ?? null) : null
}

/** Cabecera Authorization para las rutas /api/teacher (vacía si no hay sesión). */
export async function authHeaders(): Promise<Record<string, string>> {
  const token = await getAuthToken()
  return token ? { Authorization: `Bearer ${token}` } : {}
}
