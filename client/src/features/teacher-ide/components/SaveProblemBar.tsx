import type { QuizEditor } from '../useQuizEditor'

interface SaveProblemBarProps {
  editor: QuizEditor
  disabled: boolean
}

/** Guarda el código del editor en el test, preparándolo (pistas y pruebas) con la IA. */
export default function SaveProblemBar({ editor, disabled }: SaveProblemBarProps) {
  const label = editor.selectedId ? 'Guardar los cambios del problema' : 'Añadir al test'
  return (
    <button
      type="button"
      onClick={() => void editor.save()}
      disabled={disabled || editor.saving || !editor.quiz}
      className="w-full rounded-md border border-ide-success px-3 py-1.5 text-sm font-medium text-ide-success hover:bg-ide-success/10 disabled:opacity-40"
    >
      {editor.saving ? 'Preparando pistas y pruebas…' : label}
    </button>
  )
}
