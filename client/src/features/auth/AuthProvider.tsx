import { type AppState, Auth0Provider } from '@auth0/auth0-react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { auth0Config } from './authConfig'

interface AuthProviderProps {
  children: ReactNode
}

/** Proveedor de Auth0. Después del login vuelve a la página donde estaba el profesor. */
export default function AuthProvider({ children }: AuthProviderProps) {
  const navigate = useNavigate()
  if (!auth0Config) return children

  return (
    <Auth0Provider
      domain={auth0Config.domain}
      clientId={auth0Config.clientId}
      authorizationParams={{ redirect_uri: window.location.origin, audience: auth0Config.audience }}
      // La sesión se guarda en el navegador y se renueva con refresh tokens: así no se pierde al
      // recargar o abrir otra pestaña (Chrome bloquea las cookies de terceros que haría falta)
      cacheLocation="localstorage"
      useRefreshTokens
      useRefreshTokensFallback
      onRedirectCallback={(appState?: AppState) => navigate(appState?.returnTo ?? '/', { replace: true })}
    >
      {children}
    </Auth0Provider>
  )
}
