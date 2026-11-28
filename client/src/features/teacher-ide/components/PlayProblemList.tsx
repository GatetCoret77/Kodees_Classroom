import type { PlaySession } from '../usePlaySession'

interface PlayProblemListProps {
  session: PlaySession
}

/** Problemas del test en modo jugar: cuál está en marcha, cuáles se han enviado y el siguiente. */
export default function PlayProblemList({ session }: PlayProblemListProps) {
  const { quiz, sentIds, currentId, next, sending } = session
  if (!quiz) return <p className="text-[#a5a0ad]">{session.error ?? 'Cargando el test…'}</p>

  return (
    <section aria-labelledby="play-problems-title" className="flex min-h-0 flex-col">
      <div className="mb-4">
        {next ? (
          <button
            type="button"
            onClick={() => void session.send(next.id)}
            disabled={sending}
            className="w-full rounded-2xl bg-[#7952df] px-6 py-5 text-left text-white shadow-[0_18px_50px_-20px_rgba(121,82,223,0.8)] transition hover:bg-[#8967e7] disabled:opacity-60"
          >
            <span className="block font-mono text-xs uppercase tracking-wide text-white/70">
              {sentIds.length === 0 ? 'Empezar la clase' : 'Siguiente problema'}
            </span>
            <span className="mt-1 block text-xl font-semibold">
              {sending ? 'Enviando…' : `▶ Enviar «${next.title}»`}
            </span>
          </button>
        ) : (
          <p className="rounded-2xl border border-[#5fb865]/40 bg-[#5fb865]/10 px-6 py-5 text-[#9be3a0]">
            Ya has enviado todos los problemas. Cuando terminen, muestra la clasificación final desde el panel de la derecha.
          </p>
        )}
        {session.error && <p role="alert" className="mt-3 text-sm text-[#ff9b9b]">{session.error}</p>}
      </div>

      <h2 id="play-problems-title" className="mb-2 text-sm font-semibold uppercase tracking-wide text-[#a5a0ad]">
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
                isCurrent ? 'border-[#9b7af0] bg-[#7952df]/15' : 'border-white/10 bg-[#18151f]'
              }`}
            >
              <span className="font-mono text-lg font-bold text-[#625d69]">{String(index + 1).padStart(2, '0')}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-white">{problem.title}</p>
                <p className="text-xs text-[#a5a0ad]">
                  {problem.autoChecked ? `${problem.testNames.length} pruebas` : 'Sin corrección automática'}
                </p>
              </div>
              {isCurrent && <span className="rounded-full bg-[#9b7af0]/20 px-2.5 py-1 text-xs font-semibold text-[#c8b6ff]">En marcha</span>}
              {wasSent && !isCurrent && <span className="text-xs text-[#a5a0ad]">Enviado</span>}
              <button
                type="button"
                onClick={() => void session.send(problem.id)}
                disabled={sending}
                aria-label={`${wasSent ? 'Volver a enviar' : 'Enviar'} «${problem.title}»`}
                className="rounded-lg border border-white/15 px-3 py-1.5 text-sm text-white transition hover:border-[#9b7af0] hover:bg-white/5 disabled:opacity-40"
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
