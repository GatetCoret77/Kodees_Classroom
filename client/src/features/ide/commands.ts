import type { CodeFile } from './useWorkspace'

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
}

const HELP_TEXT = `Ordres disponibles:
  python <fitxer>   Executa un fitxer de Python (ex: python main.py)
  ls                Llista els fitxers
  cat <fitxer>      Mostra el contingut d'un fitxer
  clear             Neteja la terminal
  help              Mostra aquesta ajuda
`

export async function executeCommand(line: string, ctx: CommandContext): Promise<void> {
  const [command, ...args] = line.split(/\s+/)
  const findFile = (name: string) => ctx.files.find((file) => file.name === name)

  switch (command) {
    case 'help':
      ctx.out.write(HELP_TEXT)
      return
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
    default:
      ctx.out.error(`${command}: ordre no trobada. Escriu 'help' per veure les ordres disponibles.\n`)
  }
}
