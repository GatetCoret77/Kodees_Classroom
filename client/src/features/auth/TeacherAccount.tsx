import { useAuth0 } from '@auth0/auth0-react'
import { auth0Config } from './authConfig'

/** Profesor con sesión iniciada y botón para cerrarla (no se muestra en modo demo). */
export default function TeacherAccount() {
  return auth0Config ? <Auth0Account /> : null
}

function Auth0Account() {
  const { isAuthenticated, user, logout } = useAuth0()
  if (!isAuthenticated) return null

  return (
    <p className="text-center text-sm text-slate-500">
      Sessió iniciada com a <span className="font-semibold">{user?.name ?? user?.email}</span> ·{' '}
      <button
        onClick={() => void logout({ logoutParams: { returnTo: window.location.origin } })}
        className="font-semibold text-indigo-600 underline"
      >
        Tanca la sessió
      </button>
    </p>
  )
}
