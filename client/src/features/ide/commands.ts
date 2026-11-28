import type { CodeFile } from '../../types'

export interface TerminalOutput {
  write: (text: string) => void
  error: (text: string) => void
  info: (text: string) => void
}

export interface CommandContext {
  files: CodeFile[]
  activeFile: string
  out: TerminalOutput
  runFile: (fileName: string) => Promise<void>
  clear: () => void
  /** Solo en el IDE del alumno: envía el programa a comprobar */
  check?: () => Promise<void>
}

const HELP_TEXT = `Comandos disponibles:
  python <fichero>  Ejecuta un fichero de Python (ej.: python main.py)
  ls                Lista los ficheros
  cat <fichero>     Muestra el contenido de un fichero
  clear             Limpia la terminal
  help              Muestra esta ayuda
`
const CHECK_HELP = `  comprobar         Comprueba si el ejercicio ya está corregido del todo
`

export async function executeCommand(line: string, ctx: CommandContext): Promise<void> {
  const [command, ...args] = line.split(/\s+/)
  const findFile = (name: string) => ctx.files.find((file) => file.name === name)

  switch (command) {
    case 'help':
      ctx.out.write(ctx.check ? HELP_TEXT + CHECK_HELP : HELP_TEXT)
      return
    case 'comprobar':
      if (ctx.check) return ctx.check()
      break
    case 'ls':
      ctx.out.write(`${ctx.files.map((file) => file.name).join('  ')}\n`)
      return
    case 'cat': {
      const file = args[0] ? findFile(args[0]) : undefined
      if (!file) return ctx.out.error(`cat: ${args[0] ?? ''}: no existe ese fichero\n`)
      ctx.out.write(file.content.endsWith('\n') ? file.content : `${file.content}\n`)
      return
    }
    case 'clear':
      ctx.clear()
      return
    case 'python':
    case 'python3': {
      const target = args[0] ?? ctx.activeFile
      if (!findFile(target)) return ctx.out.error(`python: no se puede abrir '${target}': no existe\n`)
      if (!target.endsWith('.py')) return ctx.out.error(`python: '${target}' no es un fichero de Python\n`)
      return ctx.runFile(target)
    }
  }
  // Comandos desconocidos, y 'comprobar' fuera del IDE del alumno
  ctx.out.error(`${command}: comando no encontrado. Escribe 'help' para ver los comandos disponibles.\n`)
}
