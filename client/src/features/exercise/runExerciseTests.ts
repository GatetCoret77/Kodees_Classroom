import { runTest } from '../../lib/python-runner/testHarness'
import type { CodeFile, TestInput, TestOutput } from '../../types'

// Si el programa del alumno se queda colgado en una prueba, no le hacemos esperar 10 s por cada una
const HIDDEN_TEST_TIMEOUT_MS = 3000

/**
 * Salida del programa en cada prueba del ejercicio. La prueba sin cambios (datos del enunciado)
 * reutiliza la ejecución que el alumno ya ha visto en la terminal.
 */
export async function runExerciseTests(tests: TestInput[], files: CodeFile[], visibleRun: TestOutput): Promise<TestOutput[]> {
  const outputs: TestOutput[] = []
  for (const test of tests) {
    outputs.push(test.assignments.length === 0 ? visibleRun : await runTest(files, test.assignments, HIDDEN_TEST_TIMEOUT_MS))
  }
  return outputs
}
