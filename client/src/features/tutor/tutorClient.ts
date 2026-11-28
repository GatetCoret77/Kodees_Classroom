// Cliente del tutor. DE MOMENTO ES UN MOCK: la IA todavía no está conectada.
// Cuando se conecte, solo hay que cambiar el cuerpo de requestHint().

const MOCK_DELAY_MS = 500

export async function requestHint(question: string): Promise<string> {
  await new Promise((resolve) => setTimeout(resolve, MOCK_DELAY_MS))
  return `(La IA encara no està connectada.) Has preguntat: "${question}"`
}
