import type { Terminal } from '@xterm/xterm'

const PROMPT = '\x1b[38;2;95;184;101mkodee\x1b[0m:\x1b[38;2;53;116;240m~/ejercicio\x1b[0m$ '

export type CommandHandler = (line: string) => Promise<void>

/**
 * Edición de línea mínima sobre xterm (xterm solo pinta; no sabe qué es una "línea").
 * Soporta: escribir, borrar, Enter, historial con ↑/↓, Ctrl+C y pegar texto.
 */
export class TerminalShell {
  private line = ''
  private history: string[] = []
  private historyIndex = 0
  private busy = false

  private readonly term: Terminal
  private readonly getHandler: () => CommandHandler
  private readonly onInterrupt: () => void

  constructor(term: Terminal, getHandler: () => CommandHandler, onInterrupt: () => void) {
    this.term = term
    this.getHandler = getHandler
    this.onInterrupt = onInterrupt
    term.onData((data) => this.handleInput(data))
  }

  /** Escribe texto convirtiendo \n en \r\n (xterm lo necesita). */
  write(text: string): void {
    this.term.write(text.replace(/\r?\n/g, '\r\n'))
  }

  showPrompt(): void {
    this.term.write(PROMPT)
  }

  clear(): void {
    this.term.clear()
  }

  /** Ejecuta un comando como si el alumno lo hubiera escrito (lo usa el botón ▶). */
  async execute(command: string): Promise<void> {
    if (this.busy) return
    this.term.write(`\x1b[2K\r${PROMPT}${command}\r\n`)
    this.line = ''
    await this.runCommand(command)
  }

  private handleInput(data: string): void {
    if (this.busy) {
      if (data === '\x03') this.onInterrupt()
      return
    }
    if (data === '\x1b[A') return this.browseHistory(-1)
    if (data === '\x1b[B') return this.browseHistory(1)
    if (data.startsWith('\x1b')) return // otras teclas especiales: se ignoran

    for (const char of data) {
      if (char === '\r') {
        this.term.write('\r\n')
        void this.runCommand(this.line)
        return
      }
      if (char === '\x7f') this.deleteChar()
      else if (char === '\x03') this.cancelLine()
      else if (char >= ' ') this.insertChar(char)
    }
  }

  private async runCommand(rawLine: string): Promise<void> {
    const line = rawLine.trim()
    this.line = ''
    if (line) {
      this.history.push(line)
      this.historyIndex = this.history.length
      this.busy = true
      try {
        await this.getHandler()(line)
      } finally {
        this.busy = false
      }
    }
    this.showPrompt()
  }

  private insertChar(char: string): void {
    this.line += char
    this.term.write(char)
  }

  private deleteChar(): void {
    if (!this.line) return
    this.line = this.line.slice(0, -1)
    this.term.write('\b \b')
  }

  private cancelLine(): void {
    this.term.write('^C\r\n')
    this.line = ''
    this.showPrompt()
  }

  private browseHistory(step: number): void {
    if (!this.history.length) return
    this.historyIndex = Math.min(Math.max(this.historyIndex + step, 0), this.history.length)
    const entry = this.history[this.historyIndex] ?? ''
    this.term.write(`\x1b[2K\r${PROMPT}${entry}`)
    this.line = entry
  }
}
