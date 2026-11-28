import type { StudentState, StudentStatus } from '../../../types'

const STATUS_LABELS: Record<StudentStatus, string> = {
  idle: 'Sin empezar',
  working: 'Trabajando',
  stuck: 'Atascado',
  solved: 'Resuelto ✓',
}

interface StudentGridProps {
  students: StudentState[]
}

export default function StudentGrid({ students }: StudentGridProps) {
  if (students.length === 0) return <p className="text-slate-500">Todavía no se ha conectado nadie.</p>

  return (
    <div className="grid grid-cols-4 gap-4">
      {students.map((student) => (
        <div
          key={student.id}
          className={`rounded-xl bg-white p-4 shadow ${student.status === 'solved' ? 'ring-2 ring-emerald-500' : ''}`}
        >
          <p className="font-semibold">{student.name}</p>
          <p className="text-sm text-slate-500">
            {STATUS_LABELS[student.status]} · {student.attempts} intentos · {student.hintsUsed} pistas
          </p>
        </div>
      ))}
    </div>
  )
}
