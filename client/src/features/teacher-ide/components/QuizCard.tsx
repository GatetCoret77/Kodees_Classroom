import { Link } from 'react-router-dom'
import type { QuizSummary } from '../../../types'

const UPDATED_FORMAT = new Intl.DateTimeFormat('ca-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

interface QuizCardProps {
  quiz: QuizSummary
  onDelete: () => void
}

export default function QuizCard({ quiz, onDelete }: QuizCardProps) {
  const canPlay = quiz.problemCount > 0
  return (
    <li className="flex flex-col rounded-2xl border border-white/10 bg-[#18151f] p-5 transition hover:border-white/20">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-lg font-semibold text-white">{quiz.title}</h3>
          <p className="mt-1 text-sm text-[#a5a0ad]">
            {quiz.problemCount === 1 ? '1 problema' : `${quiz.problemCount} problemes`} · editat el{' '}
            {UPDATED_FORMAT.format(new Date(quiz.updatedAt))}
          </p>
        </div>
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Esborra «${quiz.title}»`}
          title="Esborra el test"
          className="grid size-8 shrink-0 place-items-center rounded-lg text-[#a5a0ad] transition hover:bg-white/5 hover:text-[#ff6b6b]"
        >
          ✕
        </button>
      </div>
      <div className="mt-auto flex gap-2">
        <Link
          to={`/teacher/hub/${quiz.id}/edit`}
          className="flex-1 rounded-lg border border-white/15 px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:border-[#9b7af0] hover:bg-white/5"
        >
          ✎ Edita
        </Link>
        {canPlay ? (
          <Link
            to={`/teacher/hub/${quiz.id}/play`}
            className="flex-1 rounded-lg bg-[#7952df] px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-[#8967e7]"
          >
            ▶ Juga
          </Link>
        ) : (
          <span className="flex-1 truncate rounded-lg border border-dashed border-white/10 px-4 py-2.5 text-center text-sm text-[#625d69]">
            Encara sense problemes
          </span>
        )}
      </div>
    </li>
  )
}
