import { type ReactNode, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { QuizSummary } from '../../../types'
import { createQuiz, deleteQuiz, fetchQuizzes } from '../quizzesApi'
import NewQuizDialog from './NewQuizDialog'
import QuizCard from './QuizCard'

/** Para buscar sin que importen las mayúsculas ni los acentos ("media" encuentra "Médias"). */
function normalize(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
}

interface QuizHubProps {
  /** Quién ha iniciado sesión y el botón para cerrarla; lo pone la página */
  account?: ReactNode
}

/** Hub del profesor: sus tests guardados, para editarlos o jugarlos con una clase. */
export default function QuizHub({ account }: QuizHubProps) {
  const navigate = useNavigate()
  const [quizzes, setQuizzes] = useState<QuizSummary[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [creating, setCreating] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)

  // Se incrementa con «Reintentar» para volver a pedir la lista
  const [loadAttempt, setLoadAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    setError(null)
    fetchQuizzes()
      .then((loaded) => !cancelled && setQuizzes(loaded))
      .catch((loadError: Error) => !cancelled && setError(loadError.message))
    return () => {
      cancelled = true
    }
  }, [loadAttempt])

  const create = async (title: string) => {
    setCreating(true)
    try {
      const quiz = await createQuiz(title)
      navigate(`/teacher/hub/${quiz.id}/edit`)
    } catch (createError) {
      setError((createError as Error).message)
      setCreating(false)
      setDialogOpen(false)
    }
  }

  const remove = async (quiz: QuizSummary) => {
    if (!window.confirm(`¿Borrar el test «${quiz.title}» y todos sus problemas?`)) return
    try {
      await deleteQuiz(quiz.id)
      setQuizzes((current) => current?.filter((candidate) => candidate.id !== quiz.id) ?? null)
    } catch (deleteError) {
      setError((deleteError as Error).message)
    }
  }

  const visibleQuizzes = quizzes?.filter((quiz) => normalize(quiz.title).includes(normalize(search.trim()))) ?? []

  return (
    <main className="min-h-screen bg-[#100e14] text-[#f7f5fa]">
      <header className="border-b border-white/10">
        <div className="mx-auto flex h-[76px] max-w-6xl items-center justify-between px-6">
          <a href="/" aria-label="Kodee’s Classroom, inicio" className="flex items-center gap-3">
            <span aria-hidden="true" className="relative grid size-9 place-items-center rounded-lg bg-[#7952df] font-mono text-sm font-bold text-white">
              K<span className="absolute right-1 top-1 size-1.5 rounded-full bg-[#ff6b3d]" />
            </span>
            <span className="text-sm font-semibold tracking-tight text-white">Kodee’s Classroom</span>
          </a>
          {account}
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="font-mono text-xs tracking-wide text-[#9b7af0]">HUB DEL PROFESOR</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight">Mis tests</h1>
            <p className="mt-2 max-w-xl text-[#a5a0ad]">
              Prepara los problemas con calma (con el asistente de IA) y, en clase, juega el test: los envías de uno en uno, al instante.
            </p>
          </div>
          <div className="flex w-full max-w-md gap-2">
            <div className="relative min-w-0 flex-1">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#625d69]"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Buscar un test"
                placeholder="Buscar un test…"
                className="w-full rounded-lg border border-white/15 bg-[#18151f] py-2.5 pl-9 pr-4 text-sm text-white outline-none placeholder:text-[#625d69] focus:border-[#9b7af0]"
              />
            </div>
            <button
              type="button"
              onClick={() => setDialogOpen(true)}
              className="shrink-0 rounded-lg bg-[#7952df] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#8967e7]"
            >
              + Crear
            </button>
          </div>
        </div>

        {error && (
          <div role="alert" className="mb-6 flex items-center justify-between gap-4 rounded-lg border border-[#ff6b6b]/30 bg-[#ff6b6b]/10 px-4 py-3 text-sm text-[#ff9b9b]">
            <span>{error}</span>
            {quizzes === null && (
              <button
                type="button"
                onClick={() => setLoadAttempt((attempt) => attempt + 1)}
                className="shrink-0 rounded-md border border-[#ff9b9b]/40 px-3 py-1.5 font-semibold text-white transition hover:bg-white/5"
              >
                Reintentar
              </button>
            )}
          </div>
        )}

        {quizzes === null && !error && <p className="text-[#a5a0ad]">Cargando tus tests…</p>}
        {quizzes && (
          <>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleQuizzes.map((quiz) => (
                <QuizCard key={quiz.id} quiz={quiz} onDelete={() => void remove(quiz)} />
              ))}
            </ul>
            {quizzes.length === 0 && (
              <div className="flex min-h-[40vh] flex-col items-center justify-center text-center">
                <p className="text-lg font-medium text-[#a5a0ad]">Todavía no hay ningún test</p>
                <p className="mt-1 text-sm text-[#625d69]">Crea uno con «+ Crear» para empezar.</p>
              </div>
            )}
            {search && quizzes.length > 0 && visibleQuizzes.length === 0 && (
              <p className="text-[#a5a0ad]">Ningún test coincide con «{search}».</p>
            )}
          </>
        )}
      </section>

      <NewQuizDialog
        open={dialogOpen}
        creating={creating}
        onClose={() => setDialogOpen(false)}
        onCreate={(title) => void create(title)}
      />
    </main>
  )
}
