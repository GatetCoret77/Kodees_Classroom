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

const HELP_TEXT = `Ordres disponibles:
  python <fitxer>   Executa un fitxer de Python (ex: python main.py)
  ls                Llista els fitxers
  cat <fitxer>      Mostra el contingut d'un fitxer
  clear             Neteja la terminal
  help              Mostra aquesta ajuda
`
const CHECK_HELP = `  comprovar         Comprova si l'exercici ja està corregit del tot
`

export async function executeCommand(line: string, ctx: CommandContext): Promise<void> {
  const [command, ...args] = line.split(/\s+/)
  const findFile = (name: string) => ctx.files.find((file) => file.name === name)

  switch (command) {
    case 'help':
      ctx.out.write(ctx.check ? HELP_TEXT + CHECK_HELP : HELP_TEXT)
      return
    case 'comprovar':
      if (ctx.check) return ctx.check()
      break
    case 'ls':
      ctx.out.write(`${ctx.files.map((file) => file.name).join('  ')}\n`)
      return
    case 'cat': {
      const file = args[0] ? findFile(args[0]) : undefined
      if (!file) return ctx.out.error(`cat: ${args[0] ?? ''}: no existeix aquest fitxer\n`)
      ctx.out.write(file.content.endsWith('\n') ? file.content : `${file.content}\n`)
      return
    }
    case 'clear':
      ctx.clear()
      return
    case 'python':
    case 'python3': {
      const target = args[0] ?? ctx.activeFile
      if (!findFile(target)) return ctx.out.error(`python: no es pot obrir '${target}': no existeix\n`)
      if (!target.endsWith('.py')) return ctx.out.error(`python: '${target}' no és un fitxer de Python\n`)
      return ctx.runFile(target)
    }
  }
  // Ordres desconegudes, i 'comprovar' fora de l'IDE de l'alumne
  ctx.out.error(`${command}: ordre no trobada. Escriu 'help' per veure les ordres disponibles.\n`)
}
