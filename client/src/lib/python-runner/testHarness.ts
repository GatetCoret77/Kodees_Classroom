import type { CodeFile, TestAssignment, TestOutput } from '../../types'
import { pythonRunner } from './pythonRunner'

const HARNESS_FILE = '_kodee_test.py'

// Ejecuta el programa cambiando el valor de las variables de primer nivel. Se hace con el AST
// para que funcione aunque la asignación ocupe varias líneas, y sin tocar el fichero del alumno.
const HARNESS_TEMPLATE = `
import ast, json, os

_overrides = json.loads(__OVERRIDES__)
_path = os.path.join(os.path.dirname(__file__), __ENTRY__)
with open(_path, encoding="utf-8") as _file:
    _tree = ast.parse(_file.read(), filename=_path)

for _node in _tree.body:
    _target = _node.targets[0] if isinstance(_node, ast.Assign) and len(_node.targets) == 1 else getattr(_node, "target", None)
    if isinstance(_node, (ast.Assign, ast.AnnAssign)) and isinstance(_target, ast.Name) and _target.id in _overrides:
        _node.value = ast.parse(_overrides.pop(_target.id), mode="eval").body

if _overrides:
    raise NameError("No se ha encontrado la variable: " + ", ".join(_overrides))
exec(compile(ast.fix_missing_locations(_tree), _path, "exec"), {"__name__": "__main__"})
`

export function pickEntry(files: CodeFile[]): string {
  return files.some((file) => file.name === 'main.py') ? 'main.py' : (files[0]?.name ?? '')
}

/** Ficheros y punto de entrada para ejecutar el programa con los datos de una prueba. */
export function buildTestRun(files: CodeFile[], assignments: TestAssignment[]): { files: CodeFile[]; entry: string } {
  const entry = pickEntry(files)
  if (assignments.length === 0) return { files, entry }
  const overrides = Object.fromEntries(assignments.map((assignment) => [assignment.variable, assignment.value]))
  // JSON.stringify da literales de texto válidos también en Python
  const harness = HARNESS_TEMPLATE.replace('__OVERRIDES__', JSON.stringify(JSON.stringify(overrides))).replace(
    '__ENTRY__',
    JSON.stringify(entry),
  )
  return { files: [...files, { name: HARNESS_FILE, content: harness }], entry: HARNESS_FILE }
}

/** Ejecuta una prueba sin mostrar nada: devuelve lo que imprime y si ha fallado o no ha acabado. */
export async function runTest(files: CodeFile[], assignments: TestAssignment[], timeoutMs?: number): Promise<TestOutput> {
  const run = buildTestRun(files, assignments)
  let output = ''
  const outcome = await pythonRunner.run(run.files, run.entry, { onStdout: (text) => (output += text), onStderr: () => {} }, timeoutMs)
  return { output, failed: outcome.status !== 'ok' }
}

// Misma normalización que normalize_output() en server/app/services/exercises.py
export function sameOutput(result: TestOutput, expected: string): boolean {
  if (result.failed) return false
  const normalize = (text: string) =>
    text
      .trim()
      .split('\n')
      .map((line) => line.trimEnd())
      .join('\n')
  return normalize(result.output) === normalize(expected)
}
