import type { StudentState, StudentStatus } from '../../../types'
import Avatar from '../../../components/ui/Avatar'
import { getStudentAvatarLayers } from '../../../lib/studentProfiles'

const STATUS_LABELS: Record<StudentStatus, string> = {
  idle: 'Sin empezar',
  working: 'Trabajando',
  stuck: 'Necesita ayuda',
  solved: 'Resuelto',
}

const STATUS_STYLES: Record<StudentStatus, string> = {
  idle: 'border-ide-border bg-ide-bg text-ide-muted',
  working: 'border-sky-400/30 bg-sky-400/10 text-sky-200',
  stuck: 'border-amber-400/30 bg-amber-400/10 text-amber-200',
  solved: 'border-ide-success/30 bg-ide-success/10 text-ide-success',
}

interface StudentGridProps {
  students: StudentState[]
}

export default function StudentGrid({ students }: StudentGridProps) {
  if (students.length === 0) {
    return (
      <div className="grid min-h-64 place-items-center rounded-3xl border border-dashed border-ide-border bg-ide-panel/60 px-6 text-center">
        <div>
          <p className="font-semibold text-ide-text">La clase está lista</p>
          <p className="mt-1 text-sm text-ide-muted">Todavía no se ha conectado nadie.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-3 2xl:grid-cols-4">
      {students.map((student) => (
        <div
          key={student.id}
          className="rounded-2xl border border-ide-border bg-ide-panel p-5 shadow-[0_12px_30px_rgba(0,0,0,0.16)] transition hover:border-ide-border/80"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <Avatar {...getStudentAvatarLayers(student.avatar)} alt="" className="size-10" />
              <p className="truncate text-base font-semibold text-ide-text">{student.name}</p>
            </div>
            <span className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold ${STATUS_STYLES[student.status]}`}>
              {STATUS_LABELS[student.status]}
            </span>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <p className="rounded-xl bg-ide-bg px-3 py-2 text-xs text-ide-muted">
              <span className="block text-lg font-semibold text-ide-text">{student.attempts}</span> intentos
            </p>
            <p className="rounded-xl bg-ide-bg px-3 py-2 text-xs text-ide-muted">
              <span className="block text-lg font-semibold text-ide-text">{student.hintsUsed}</span> pistas
            </p>
          </div>
        </div>
      ))}
    </div>
  )
}
