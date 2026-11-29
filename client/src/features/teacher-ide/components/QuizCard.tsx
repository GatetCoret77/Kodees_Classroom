import { Link } from 'react-router-dom'
import trashIcon from '../../../../../assets/icons/trash.svg'
import type { QuizSummary } from '../../../types'
import { openPlayWindow } from '../openPlayWindow'

const UPDATED_FORMAT = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

interface QuizCardProps {
  quiz: QuizSummary
  onDelete: () => void
}

export default function QuizCard({ quiz, onDelete }: QuizCardProps) {
  const canPlay = quiz.problemCount > 0
  return (
    <li className="flex flex-col rounded-3xl border border-ide-border bg-ide-panel p-6 shadow-[0_12px_30px_rgba(0,0,0,0.16)] transition hover:-translate-y-0.5 hover:border-ide-accent/50">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-lg font-semibold text-ide-text">{quiz.title}</h3>
          <p className="mt-1 text-sm leading-5 text-ide-muted">
            {quiz.problemCount === 1 ? '1 problema' : `${quiz.problemCount} problemas`} · editado el{' '}
            {UPDATED_FORMAT.format(new Date(quiz.updatedAt))}
          </p>
        </div>
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Borrar «${quiz.title}»`}
          title="Borrar el test"
          className="grid size-9 shrink-0 place-items-center rounded-xl text-ide-muted transition hover:bg-ide-hover hover:text-ide-error focus-visible:outline-2 focus-visible:outline-ide-accent"
        >
          {/* Máscara: el icono toma el color del texto (rojo al pasar el ratón). La URL va entre comillas
              porque Vite incrusta el SVG como data: con comillas simples, que la romperían */}
          <span
            aria-hidden="true"
            className="size-[18px] bg-current"
            style={{ mask: `url("${trashIcon}") center / contain no-repeat` }}
          />
        </button>
      </div>
      <div className="mt-auto flex gap-2">
        <Link
          to={`/teacher/hub/${quiz.id}/edit`}
          className="flex-1 rounded-xl border border-ide-border px-4 py-2.5 text-center text-sm font-semibold text-ide-text transition hover:border-ide-accent hover:bg-ide-hover"
        >
          Editar
        </Link>
        {canPlay ? (
          <button
            type="button"
            onClick={() => openPlayWindow(quiz.id)}
            className="flex-1 rounded-xl bg-ide-accent px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:brightness-110"
          >
            Jugar
          </button>
        ) : (
          <span className="flex-1 truncate rounded-xl border border-dashed border-ide-border px-4 py-2.5 text-center text-sm text-ide-muted">
            Todavía sin problemas
          </span>
        )}
      </div>
    </li>
  )
}
