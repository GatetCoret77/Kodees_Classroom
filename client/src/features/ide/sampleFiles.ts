import type { CodeFile } from './useWorkspace'

// Código inicial provisional. Más adelante los ejercicios vendrán del backend.
export const SAMPLE_FILES: CodeFile[] = [
  {
    name: 'main.py',
    content: 'notes = [7, 5, 9, 6, 8]\n\ntotal = 0\nfor nota in notes:\n    total = total + nota\n\nprint("La mitjana és:", total / len(notes))\n',
  },
]
