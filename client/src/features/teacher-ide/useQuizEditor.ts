import { useEffect, useState } from 'react'
import type { CodeFile, Quiz } from '../../types'
import { prepareClassExercise } from './prepareExercise'
import * as api from './quizzesApi'
import type { ChatEntry } from './useTeacherAssistant'

export const EMPTY_PROGRAM: CodeFile[] = [{ name: 'main.py', content: '' }]

type Note = Omit<ChatEntry, 'id' | 'role'>

export interface QuizEditor {
  quiz: Quiz | null
  loadError: string | null
  /** Problema abierto en el editor; null = uno nuevo que aún no está en el test */
  selectedId: string | null
  saving: boolean
  select: (problemId: string) => void
  startNew: () => void
  save: () => Promise<void>
  remove: (problemId: string) => Promise<void>
  move: (problemId: string, offset: -1 | 1) => Promise<void>
  rename: (title: string) => Promise<void>
}

/**
 * Modo editar de un test: qué problema está abierto, guardarlo (preparándolo con la IA),
 * borrarlo, reordenarlo y renombrar el test. Los avisos salen en el chat con `notify`.
 */
export function useQuizEditor(
  quizId: string,
  files: CodeFile[],
  loadFiles: (files: CodeFile[]) => void,
  notify: (note: Note) => void,
): QuizEditor {
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let cancelled = false
    api
      .fetchQuiz(quizId)
      .then((loaded) => {
        if (cancelled) return
        setQuiz(loaded)
        const first = loaded.problems[0]
        setSelectedId(first?.id ?? null)
        loadFiles(first?.files ?? EMPTY_PROGRAM)
      })
      .catch((error: Error) => !cancelled && setLoadError(error.message))
    return () => {
      cancelled = true
    }
  }, [quizId, loadFiles])

  const select = (problemId: string) => {
    const problem = quiz?.problems.find((candidate) => candidate.id === problemId)
    if (!problem) return
    setSelectedId(problemId)
    loadFiles(problem.files)
  }

  const startNew = () => {
    setSelectedId(null)
    loadFiles(EMPTY_PROGRAM)
  }

  // Envuelve una operación del test: actualiza el estado y avisa en el chat si falla
  const run = async (operation: () => Promise<Quiz | null>) => {
    try {
      const updated = await operation()
      if (updated) setQuiz(updated)
    } catch (error) {
      notify({ content: (error as Error).message, failed: true })
    }
  }

  const save = async () => {
    setSaving(true)
    try {
      const { autoChecked, ...problem } = await prepareClassExercise(files)
      const updated = selectedId
        ? await api.updateProblem(quizId, selectedId, problem)
        : await api.addProblem(quizId, problem)
      setQuiz(updated)
      if (!selectedId) setSelectedId(updated.problems.at(-1)?.id ?? null)
      const testNames = problem.testCases.map((testCase) => testCase.name)
      const checkNote = autoChecked
        ? `Se corregirá con ${testNames.length} pruebas: ${testNames.join(', ')}.`
        : 'Sin IA no puedo calcular la salida correcta, así que no se corregirá automáticamente.'
      notify({
        content: `Problema «${problem.title}» ${selectedId ? 'actualizado' : 'añadido al test'}. ${checkNote}`,
        studentHints: problem.hints,
      })
    } catch (error) {
      notify({ content: (error as Error).message, failed: true })
    } finally {
      setSaving(false)
    }
  }

  const remove = (problemId: string) =>
    run(async () => {
      const updated = await api.deleteProblem(quizId, problemId)
      if (problemId === selectedId) {
        setSelectedId(null)
        loadFiles(EMPTY_PROGRAM)
      }
      return updated
    })

  const move = (problemId: string, offset: -1 | 1) =>
    run(async () => {
      const ids = quiz?.problems.map((problem) => problem.id) ?? []
      const from = ids.indexOf(problemId)
      const to = from + offset
      if (from < 0 || to < 0 || to >= ids.length) return null
      ;[ids[from], ids[to]] = [ids[to], ids[from]]
      return api.reorderProblems(quizId, ids)
    })

  const rename = (title: string) =>
    run(async () => {
      if (!quiz || !title.trim() || title.trim() === quiz.title) return null
      await api.renameQuiz(quizId, title.trim())
      return { ...quiz, title: title.trim() }
    })

  return { quiz, loadError, selectedId, saving, select, startNew, save, remove, move, rename }
}
