import { runTest, sameOutput } from '../../lib/python-runner/testHarness'
import type { CodeFile, TestCase, TestInput } from '../../types'
import { findHunks, isCommentOnly, revertHunk } from './lineDiff'

// Las versiones con errores pueden tener bucles infinitos: no hace falta esperar 10 s
const VARIANT_TIMEOUT_MS = 3000
const BASELINE_TEST_NAME = 'Datos del enunciado'

const SOLUTION_FAILS = 'La versión corregida que ha generado la IA no se ejecuta bien. Vuelve a intentarlo.'
const NOTHING_DETECTABLE =
  'No se puede enviar: el programa con errores pasa todas las pruebas (o no tiene errores, o no se notan en lo que imprime). Pide al asistente que cambie los errores o los datos.'

interface ErrorVariant {
  file: string
  /** Línia del programa original on hi ha l'error (des d'1) */
  line: number
  files: CodeFile[]
}

/**
 * Calcula las pruebas del ejercicio y comprueba que sirven para corregirlo:
 * - la salida esperada de cada prueba sale de ejecutar la solución (las que fallan se descartan);
 * - el programa original y cada versión con un único error sin arreglar tienen que fallar
 *   alguna prueba. Si no, un alumno podría "resolverlo" sin arreglar ese error.
 */
export async function computeTestCases(
  files: CodeFile[],
  solutionFiles: CodeFile[],
  extraTests: TestInput[],
): Promise<TestCase[]> {
  const candidates: TestInput[] = [{ name: BASELINE_TEST_NAME, assignments: [] }, ...extraTests]
  const cases: TestCase[] = []
  for (const test of candidates) {
    const result = await runTest(solutionFiles, test.assignments, VARIANT_TIMEOUT_MS)
    if (!result.failed) cases.push({ ...test, expectedOutput: result.output })
    else if (test.assignments.length === 0) throw new Error(SOLUTION_FAILS)
  }

  if (await passesAllTests(files, cases)) throw new Error(NOTHING_DETECTABLE)
  const variants = buildSingleErrorVariants(files, solutionFiles)
  // Con un solo error, la variante es el propio original, que ya está comprobado
  if (variants.length < 2) return cases
  for (const variant of variants) {
    if (await passesAllTests(variant.files, cases)) {
      throw new Error(
        `No se puede enviar: el error de ${variant.file} (línea ${variant.line}) pasa todas las pruebas, así que no se podría comprobar si lo han arreglado. Pide al asistente que lo cambie.`,
      )
    }
  }
  return cases
}

async function passesAllTests(files: CodeFile[], cases: TestCase[]): Promise<boolean> {
  for (const testCase of cases) {
    const result = await runTest(files, testCase.assignments, VARIANT_TIMEOUT_MS)
    if (!sameOutput(result, testCase.expectedOutput)) return false
  }
  return true
}

/** Una versión por error: la solución con solo ese error devuelto. */
function buildSingleErrorVariants(files: CodeFile[], solutionFiles: CodeFile[]): ErrorVariant[] {
  const variants: ErrorVariant[] = []
  for (const solutionFile of solutionFiles) {
    const originalFile = files.find((file) => file.name === solutionFile.name)
    if (!originalFile) continue
    const original = originalFile.content.split('\n')
    const solution = solutionFile.content.split('\n')
    for (const hunk of findHunks(original, solution)) {
      if (isCommentOnly(original, solution, hunk)) continue
      const content = revertHunk(original, solution, hunk).join('\n')
      variants.push({
        file: solutionFile.name,
        line: hunk.originalStart + 1,
        files: solutionFiles.map((file) => (file === solutionFile ? { ...file, content } : file)),
      })
    }
  }
  return variants
}
