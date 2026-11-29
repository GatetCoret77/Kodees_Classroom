export function openPlayWindow(quizId: string): void {
  window.open(`/teacher/hub/${encodeURIComponent(quizId)}/play`, '_blank', 'noopener,noreferrer')
}