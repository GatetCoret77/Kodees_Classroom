import { useAuth0 } from '@auth0/auth0-react'
import { type ReactNode, useEffect, useState } from 'react'
import { setTokenProvider } from '../../lib/authToken'
import { reconnectWithToken } from '../../lib/socket'
import { auth0Config, teacherPermission } from './authConfig'
import NoTeacherAccess from './NoTeacherAccess'
import { hasTeacherPermission } from './teacherPermission'

interface RequireTeacherProps {
  children: ReactNode
}

type Access = 'checking' | 'teacher' | 'denied'

// La Action de Auth0 asigna el rol durante el login, pero el token de ese login aún no lo lleva:
// se piden tokens nuevos unas cuantas veces antes de decir que no es profesor
const PERMISSION_RETRIES = 3
const RETRY_DELAY_MS = 2000

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** Páginas del profesor: piden iniciar sesión con Auth0 (en modo demo, no piden nada). */
export default function RequireTeacher({ children }: RequireTeacherProps) {
  return auth0Config ? <RequireAuth0Session>{children}</RequireAuth0Session> : children
}

function RequireAuth0Session({ children }: RequireTeacherProps) {
  const { isLoading, isAuthenticated, error, user, loginWithRedirect, logout, getAccessTokenSilently } = useAuth0()
  const [access, setAccess] = useState<Access>('checking')
  // Se incrementa con «comprobar de nuevo» para repetir la comprobación del permiso
  const [checkAttempt, setCheckAttempt] = useState(0)
  const [checkError, setCheckError] = useState<string | null>(null)

  useEffect(() => {
    if (isLoading || isAuthenticated || error) return
    const returnTo = window.location.pathname + window.location.search
    void loginWithRedirect({ appState: { returnTo } })
  }, [isLoading, isAuthenticated, error, loginWithRedirect])

  // Con sesión: se comprueba el permiso de profesor y, si lo tiene, el token acompaña las llamadas
  // a la API y la conexión de Socket.IO
  useEffect(() => {
    if (!isAuthenticated) return
    let cancelled = false
    setAccess('checking')
    setCheckError(null)
    const checkAccess = async () => {
      let token = await getAccessTokenSilently()
      const isTeacher = () => hasTeacherPermission(token, teacherPermission)
      for (let retry = 0; retry < PERMISSION_RETRIES && !isTeacher(); retry++) {
        await wait(RETRY_DELAY_MS)
        token = await getAccessTokenSilently({ cacheMode: 'off' })
      }
      if (cancelled) return
      if (!isTeacher()) {
        setAccess('denied')
        return
      }
      setTokenProvider(() => getAccessTokenSilently())
      await reconnectWithToken()
      if (!cancelled) setAccess('teacher')
    }
    checkAccess().catch((checkFailure: Error) => !cancelled && setCheckError(checkFailure.message))
    return () => {
      cancelled = true
      setTokenProvider(null)
    }
  }, [isAuthenticated, getAccessTokenSilently, checkAttempt])

  const signOut = () => void logout({ logoutParams: { returnTo: window.location.origin } })

  if (error) return <AuthMessage text={`No se ha podido iniciar sesión: ${error.message}`} />
  if (checkError) return <AuthMessage text={`No se ha podido comprobar tu cuenta: ${checkError}`} />
  if (access === 'denied') {
    return (
      <NoTeacherAccess
        email={user?.email}
        onRetry={() => setCheckAttempt((attempt) => attempt + 1)}
        onLogout={signOut}
      />
    )
  }
  if (!isAuthenticated) return <AuthMessage text="Iniciando sesión…" />
  if (access === 'checking') return <AuthMessage text="Comprobando tu cuenta…" />
  return children
}

function AuthMessage({ text }: { text: string }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#17171c] px-6 text-ide-text">
      <div role="status" className="flex w-full max-w-md items-center gap-4 rounded-3xl border border-ide-border/80 bg-ide-panel p-6 shadow-[0_12px_30px_rgba(0,0,0,0.22)]">
        <span className="size-3 shrink-0 animate-pulse rounded-full bg-ide-accent" aria-hidden="true" />
        <p className="text-sm leading-6">{text}</p>
      </div>
    </main>
  )
}
