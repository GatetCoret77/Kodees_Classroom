import type { PlaySession } from '../usePlaySession'

interface PlayProblemListProps {
  session: PlaySession
}

/** Problemas del test en modo jugar: cuál está en marcha, cuáles se han enviado y el siguiente. */
export default function PlayProblemList({ session }: PlayProblemListProps) {
  const { quiz, sentIds, currentId, next, sending } = session
  if (!quiz) return <p className="rounded-2xl border border-ide-border bg-ide-panel p-5 text-sm text-ide-muted">{session.error ?? 'Cargando el test…'}</p>

  return (
    <section aria-labelledby="play-problems-title" className="flex min-h-0 flex-col rounded-3xl border border-ide-border bg-ide-panel p-5">
      <div className="mb-4">
        {next ? (
          <button
            type="button"
            onClick={() => void session.send(next.id)}
            disabled={sending}
            className="w-full rounded-2xl bg-ide-accent px-6 py-5 text-left text-white shadow-[0_18px_50px_-20px_rgba(121,82,223,0.6)] transition hover:brightness-110 disabled:opacity-60"
          >
            <span className="block font-mono text-xs uppercase tracking-[0.14em] text-white/75">
              {sentIds.length === 0 ? 'Empezar la clase' : 'Siguiente problema'}
            </span>
            <span className="mt-1 block text-xl font-semibold">
              {sending ? 'Enviando…' : `Enviar «${next.title}»`}
            </span>
          </button>
        ) : (
          <p className="rounded-2xl border border-ide-success/30 bg-ide-success/10 px-6 py-5 text-ide-success">
            Ya has enviado todos los problemas. Cuando terminen, muestra la clasificación final desde el panel de la derecha.
          </p>
        )}
        {session.error && <p role="alert" className="mt-3 text-sm text-ide-error">{session.error}</p>}
      </div>

      <h2 id="play-problems-title" className="mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-ide-muted">
        Problemas del test
      </h2>
      <ol className="min-h-0 space-y-2 overflow-y-auto pr-1">
        {quiz.problems.map((problem, index) => {
          const isCurrent = problem.id === currentId
          const wasSent = sentIds.includes(problem.id)
          return (
            <li
              key={problem.id}
              className={`flex items-center gap-4 rounded-xl border px-4 py-3 ${
                isCurrent ? 'border-ide-accent bg-ide-accent/10' : 'border-ide-border bg-ide-bg'
              }`}
            >
              <span className="font-mono text-lg font-bold text-ide-muted">{String(index + 1).padStart(2, '0')}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-ide-text">{problem.title}</p>
                <p className="text-xs text-ide-muted">
                  {problem.autoChecked ? `${problem.testNames.length} pruebas` : 'Sin corrección automática'}
                </p>
              </div>
              {isCurrent && <span className="rounded-full bg-ide-accent/20 px-2.5 py-1 text-xs font-semibold text-ide-accent">En marcha</span>}
              {wasSent && !isCurrent && <span className="text-xs text-ide-muted">Enviado</span>}
              <button
                type="button"
                onClick={() => void session.send(problem.id)}
                disabled={sending}
                aria-label={`${wasSent ? 'Volver a enviar' : 'Enviar'} «${problem.title}»`}
                className="rounded-xl border border-ide-border px-3 py-1.5 text-sm text-ide-text transition hover:border-ide-accent hover:bg-ide-hover disabled:opacity-40"
              >
                {wasSent ? 'Reenviar' : 'Enviar'}
              </button>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
