import { useAuth0 } from '@auth0/auth0-react'
import { type ReactNode, useEffect, useState } from 'react'
import { setTokenProvider } from '../../lib/authToken'
import { reconnectWithToken } from '../../lib/socket'
import { auth0Config } from './authConfig'

interface RequireTeacherProps {
  children: ReactNode
}

/** Páginas del profesor: piden iniciar sesión con Auth0 (en modo demo, no piden nada). */
export default function RequireTeacher({ children }: RequireTeacherProps) {
  return auth0Config ? <RequireAuth0Session>{children}</RequireAuth0Session> : children
}

function RequireAuth0Session({ children }: RequireTeacherProps) {
  const { isLoading, isAuthenticated, error, loginWithRedirect, getAccessTokenSilently } = useAuth0()
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    if (isLoading || isAuthenticated || error) return
    const returnTo = window.location.pathname + window.location.search
    void loginWithRedirect({ appState: { returnTo } })
  }, [isLoading, isAuthenticated, error, loginWithRedirect])

  // Con sesión: el token acompaña las llamadas a la API y la conexión de Socket.IO
  useEffect(() => {
    if (!isAuthenticated) return
    let cancelled = false
    setTokenProvider(() => getAccessTokenSilently())
    void reconnectWithToken().then(() => !cancelled && setConnected(true))
    return () => {
      cancelled = true
      setTokenProvider(null)
    }
  }, [isAuthenticated, getAccessTokenSilently])

  if (error) return <AuthMessage text={`No s'ha pogut iniciar la sessió: ${error.message}`} />
  if (!isAuthenticated || !connected) return <AuthMessage text="Iniciant la sessió…" />
  return children
}

function AuthMessage({ text }: { text: string }) {
  return <p className="flex min-h-screen items-center justify-center bg-ide-bg text-ide-text">{text}</p>
}
