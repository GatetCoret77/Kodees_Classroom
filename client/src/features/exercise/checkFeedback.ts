import type { AttemptResult } from '../../types'

/** Mismo formato que CheckFeedback del IDE (se compara por estructura, sin importarlo). */
export interface CheckOutcome {
  verdict: 'solved' | 'not-solved' | 'unavailable'
  message: string
}

const SERVER_UNREACHABLE: CheckOutcome = {
  verdict: 'unavailable',
  message: "No s'ha pogut contactar amb el servidor. Torna-ho a provar d'aquí a una estona.",
}
const NOT_CHECKABLE: CheckOutcome = {
  verdict: 'unavailable',
  message: 'Aquest exercici no es pot comprovar automàticament. Pregunta-ho al professor.',
}
const UNCHANGED: CheckOutcome = {
  verdict: 'not-solved',
  message: "✗ Encara no has canviat res del codi: busca els errors i arregla'ls abans de comprovar.",
}

/** Mensaje para el alumno a partir del resultado del servidor, con el detalle de cada prueba. */
export function buildCheckFeedback(result: AttemptResult | null): CheckOutcome {
  if (!result) return SERVER_UNREACHABLE
  if (!result.checked) return NOT_CHECKABLE
  const tests = result.testResults
  const passed = tests.filter((test) => test.passed).length

  if (result.success) {
    const detail = tests.length > 1 ? ` Has superat les ${tests.length} proves.` : ''
    return { verdict: 'solved', message: `✓ Correcte! El programa ja està corregit del tot.${detail}` }
  }
  // Todas las pruebas bien pero no resuelto: el servidor ha visto el código sin cambios
  if (tests.length > 0 && passed === tests.length) return UNCHANGED
  if (tests.length <= 1) {
    return { verdict: 'not-solved', message: "✗ Encara no està corregit del tot: la sortida no és l'esperada. Continua provant!" }
  }
  const lines = tests.map((test) => `  ${test.passed ? '✓' : '✗'} ${test.name}`)
  return {
    verdict: 'not-solved',
    message: [`✗ Encara no està corregit del tot: has superat ${passed} de ${tests.length} proves.`, ...lines].join('\n'),
  }
}
