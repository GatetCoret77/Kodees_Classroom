/** Bloque de líneas que cambia entre dos versiones de un fichero (índices desde 0, fin exclusivo). */
export interface Hunk {
  originalStart: number
  originalEnd: number
  solutionStart: number
  solutionEnd: number
}

/** Diff por líneas (LCS). Los espacios al final de línea no cuentan como cambio. */
export function findHunks(original: string[], solution: string[]): Hunk[] {
  const a = original.map((line) => line.trimEnd())
  const b = solution.map((line) => line.trimEnd())
  // lcs[i][j] = longitud de la subsecuencia común más larga de a[i:] y b[j:]
  const lcs = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0))
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      lcs[i][j] = a[i] === b[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1])
    }
  }

  const hunks: Hunk[] = []
  let current: Hunk | null = null
  let i = 0
  let j = 0
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      if (current) hunks.push(current)
      current = null
      i++
      j++
      continue
    }
    current ??= { originalStart: i, originalEnd: i, solutionStart: j, solutionEnd: j }
    if (j < b.length && (i === a.length || lcs[i][j + 1] >= lcs[i + 1][j])) current.solutionEnd = ++j
    else current.originalEnd = ++i
  }
  if (current) hunks.push(current)
  return hunks
}

/** La solución con un único bloque devuelto a como estaba en el original. */
export function revertHunk(original: string[], solution: string[], hunk: Hunk): string[] {
  return [
    ...solution.slice(0, hunk.solutionStart),
    ...original.slice(hunk.originalStart, hunk.originalEnd),
    ...solution.slice(hunk.solutionEnd),
  ]
}

/** true si el bloque solo cambia comentarios o líneas en blanco (no es un error de verdad). */
export function isCommentOnly(original: string[], solution: string[], hunk: Hunk): boolean {
  const codeOf = (lines: string[]) =>
    lines
      .map((line) => line.replace(/\s*#.*$/, '').trimEnd())
      .filter((line) => line !== '')
      .join('\n')
  return (
    codeOf(original.slice(hunk.originalStart, hunk.originalEnd)) ===
    codeOf(solution.slice(hunk.solutionStart, hunk.solutionEnd))
  )
}
