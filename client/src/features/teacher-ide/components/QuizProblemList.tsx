import { ArrowDown, ArrowLeft, ArrowUp, Check, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { QuizEditor } from '../useQuizEditor'
import { openPlayWindow } from '../openPlayWindow'

interface QuizProblemListProps {
  editor: QuizEditor
  minimized: boolean
  onToggleMinimized: () => void
}

const ICON_BUTTON =
  'grid size-6 place-items-center rounded text-ide-muted hover:bg-ide-hover hover:text-ide-text disabled:opacity-30 disabled:hover:bg-transparent'

/** Modo editar: problemas del test, en orden. Se abren en el editor haciendo clic. */
export default function QuizProblemList({ editor, minimized, onToggleMinimized }: QuizProblemListProps) {
  const { quiz, selectedId } = editor

  if (minimized) {
    return (
      <aside className="h-full border-r border-ide-border bg-ide-panel">
        <button
          type="button"
          onClick={onToggleMinimized}
          aria-label="Abrir la lista de problemas"
          title="Abrir la lista de problemas"
          className="flex h-full w-full flex-col items-center gap-2 pt-3 text-ide-muted hover:bg-ide-hover hover:text-ide-text"
        >
          <span className="grid size-7 place-items-center rounded-lg border border-ide-border text-xs font-semibold" aria-hidden="true">01</span>
          <span className="text-[10px] font-semibold uppercase tracking-wide [writing-mode:vertical-rl]">Problemas</span>
        </button>
      </aside>
    )
  }

  return (
    <aside className="flex h-full min-w-0 flex-col border-r border-ide-border bg-ide-panel">
      <header className="shrink-0 border-b border-ide-border p-3">
        <div className="mb-2 flex items-center justify-between">
          <Link to="/teacher/hub" className="flex items-center gap-1 text-xs text-ide-muted hover:text-ide-text">
            <ArrowLeft aria-hidden="true" className="size-3.5" />
            Mis tests
          </Link>
          <button type="button" onClick={onToggleMinimized} aria-label="Minimizar la lista" title="Minimizar" className={ICON_BUTTON}>
            —
          </button>
        </div>
        {quiz && (
          <input
            key={quiz.title}
            defaultValue={quiz.title}
            aria-label="Nombre del test"
            onBlur={(event) => void editor.rename(event.target.value)}
            onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
            className="w-full rounded border border-transparent bg-transparent px-1 py-0.5 text-base font-semibold text-ide-text outline-none hover:border-ide-border focus:border-ide-accent"
          />
        )}
        <p className="px-1 text-xs text-ide-muted">
          {quiz ? (quiz.problems.length === 1 ? '1 problema' : `${quiz.problems.length} problemas`) : editor.loadError ?? 'Cargando…'}
        </p>
      </header>

      <ol aria-label="Problemas del test" className="min-h-0 flex-1 space-y-1.5 overflow-y-auto p-2">
        {quiz?.problems.map((problem, index) => {
          const selected = problem.id === selectedId
          return (
            <li key={problem.id} className={`group rounded-lg border ${selected ? 'border-ide-accent bg-ide-accent/10' : 'border-transparent hover:bg-ide-hover'}`}>
              <div className="flex items-start gap-2 p-2">
                <button type="button" onClick={() => editor.select(problem.id)} className="min-w-0 flex-1 text-left">
                  <span className="block truncate text-sm font-medium text-ide-text">
                    <span className="mr-1.5 font-mono text-ide-muted">{index + 1}.</span>
                    {problem.title}
                  </span>
                  <span className={`flex items-center gap-1 text-[11px] ${problem.autoChecked ? 'text-ide-success' : 'text-ide-muted'}`}>
                    {problem.autoChecked && <Check aria-hidden="true" className="size-3" strokeWidth={2.5} />}
                    {problem.autoChecked ? `${problem.testNames.length} pruebas` : 'Sin corrección automática'}
                  </span>
                </button>
                <div className="flex shrink-0 gap-0.5 opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
                  <button type="button" onClick={() => void editor.move(problem.id, -1)} disabled={index === 0} aria-label={`Subir «${problem.title}»`} className={ICON_BUTTON}>
                    <ArrowUp aria-hidden="true" className="size-3.5" />
                  </button>
                  <button type="button" onClick={() => void editor.move(problem.id, 1)} disabled={index === quiz.problems.length - 1} aria-label={`Bajar «${problem.title}»`} className={ICON_BUTTON}>
                    <ArrowDown aria-hidden="true" className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => window.confirm(`¿Borrar «${problem.title}»?`) && void editor.remove(problem.id)}
                    aria-label={`Borrar «${problem.title}»`}
                    className={`${ICON_BUTTON} hover:text-ide-error`}
                  >
                    <X aria-hidden="true" className="size-3.5" />
                  </button>
                </div>
              </div>
            </li>
          )
        })}
        {selectedId === null && quiz && (
          <li className="rounded-lg border border-dashed border-ide-accent p-2 text-sm text-ide-text">
            <span className="mr-1.5 font-mono text-ide-muted">{quiz.problems.length + 1}.</span>
            Problema nuevo <span className="text-ide-muted">(sin guardar)</span>
          </li>
        )}
      </ol>

      <footer className="shrink-0 space-y-2 border-t border-ide-border p-3">
        <button
          type="button"
          onClick={editor.startNew}
          disabled={selectedId === null}
          className="w-full rounded-md border border-ide-border px-3 py-1.5 text-sm text-ide-text hover:border-ide-accent hover:bg-ide-hover disabled:opacity-40"
        >
          Añadir problema
        </button>
        {quiz && quiz.problems.length > 0 && (
          <button
            type="button"
            onClick={() => openPlayWindow(quiz.id)}
            className="block w-full rounded-xl bg-ide-accent px-3 py-2.5 text-center text-sm font-semibold text-white hover:brightness-110"
          >
            Jugar este test
          </button>
        )}
      </footer>
    </aside>
  )
}
