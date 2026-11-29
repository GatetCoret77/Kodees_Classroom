import { Lock } from 'lucide-react'

interface NoTeacherAccessProps {
  email: string | undefined
  onRetry: () => void
  onLogout: () => void
}

/** La cuenta ha iniciado sesión pero no tiene el permiso de profesor (rol de Auth0). */
export default function NoTeacherAccess({ email, onRetry, onLogout }: NoTeacherAccessProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#17171c] px-6 text-ide-text">
      <section
        aria-labelledby="no-teacher-title"
        className="w-full max-w-md rounded-3xl border border-ide-border/80 bg-ide-panel p-8 text-center shadow-[0_12px_30px_rgba(0,0,0,0.22)]"
      >
        <div className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-ide-hover text-ide-muted">
          <Lock aria-hidden="true" className="size-7" />
        </div>
        <h1 id="no-teacher-title" className="text-2xl font-semibold tracking-tight">
          Esta cuenta no es de profesor
        </h1>
        <p className="mt-3 text-sm leading-6 text-ide-muted">
          Has iniciado sesión
          {email && (
            <>
              {' '}como <span className="font-medium text-ide-text">{email}</span>
            </>
          )}
          , pero no tiene permiso para entrar en la zona del profesor. Pide acceso a quien administra Kodee
          Classroom o entra con otra cuenta.
        </p>
        <button
          type="button"
          onClick={onLogout}
          className="mt-8 flex h-14 w-full items-center justify-center rounded-2xl bg-ide-accent text-base font-semibold text-white transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ide-accent"
        >
          Cerrar sesión
        </button>
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 text-sm text-ide-muted underline transition hover:text-ide-text"
        >
          Ya tengo acceso, comprobar de nuevo
        </button>
      </section>
    </main>
  )
}
