import type { AttemptResult } from '../../types'

/** Mismo formato que CheckFeedback del IDE (se compara por estructura, sin importarlo). */
export interface CheckOutcome {
  verdict: 'solved' | 'not-solved' | 'unavailable'
  message: string
}

const SERVER_UNREACHABLE: CheckOutcome = {
  verdict: 'unavailable',
  message: 'No se ha podido contactar con el servidor. Vuelve a intentarlo dentro de un rato.',
}
const NOT_CHECKABLE: CheckOutcome = {
  verdict: 'unavailable',
  message: 'Este ejercicio no se puede comprobar automáticamente. Pregúntale al profesor.',
}
const UNCHANGED: CheckOutcome = {
  verdict: 'not-solved',
  message: '✗ Todavía no has cambiado nada del código: busca los errores y arréglalos antes de comprobar.',
}

/** Mensaje para el alumno a partir del resultado del servidor, con el detalle de cada prueba. */
export function buildCheckFeedback(result: AttemptResult | null): CheckOutcome {
  if (!result) return SERVER_UNREACHABLE
  if (!result.checked) return NOT_CHECKABLE
  const tests = result.testResults
  const passed = tests.filter((test) => test.passed).length

  if (result.success) {
    const detail = tests.length > 1 ? ` Has superado las ${tests.length} pruebas.` : ''
    return { verdict: 'solved', message: `✓ ¡Correcto! El programa ya está corregido del todo.${detail}` }
  }
  // Todas las pruebas bien pero no resuelto: el servidor ha visto el código sin cambios
  if (tests.length > 0 && passed === tests.length) return UNCHANGED
  if (tests.length <= 1) {
    return { verdict: 'not-solved', message: '✗ Todavía no está corregido del todo: la salida no es la esperada. ¡Sigue intentándolo!' }
  }
  const lines = tests.map((test) => `  ${test.passed ? '✓' : '✗'} ${test.name}`)
  return {
    verdict: 'not-solved',
    message: [`✗ Todavía no está corregido del todo: has superado ${passed} de ${tests.length} pruebas.`, ...lines].join('\n'),
  }
}
