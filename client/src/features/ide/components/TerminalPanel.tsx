import { FitAddon } from '@xterm/addon-fit'
import { Terminal } from '@xterm/xterm'
import { useEffect, useRef } from 'react'
import { type CommandHandler, TerminalShell } from '../terminalShell'

interface TerminalPanelProps {
  onCommand: CommandHandler
  onInterrupt: () => void
  onReady: (shell: TerminalShell) => void
}

const WELCOME = "\x1b[1mTerminal de Kodee\x1b[0m · escribe \x1b[36mhelp\x1b[0m para ver los comandos, o \x1b[36mpython main.py\x1b[0m para ejecutar.\n"

export default function TerminalPanel({ onCommand, onInterrupt, onReady }: TerminalPanelProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  // Refs para que el shell (creado una sola vez) use siempre los callbacks más recientes.
  const commandRef = useRef(onCommand)
  const interruptRef = useRef(onInterrupt)
  const readyRef = useRef(onReady)

  useEffect(() => {
    commandRef.current = onCommand
    interruptRef.current = onInterrupt
    readyRef.current = onReady
  }, [onCommand, onInterrupt, onReady])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const term = new Terminal({
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: 13,
      cursorBlink: true,
      theme: { background: '#1e1f22', foreground: '#dfe1e5', cursor: '#dfe1e5', selectionBackground: '#214283' },
    })
    const fitAddon = new FitAddon()
    term.loadAddon(fitAddon)
    term.open(container)

    const fit = () => {
      if (container.clientWidth > 0 && container.clientHeight > 0) fitAddon.fit()
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(container)

    const shell = new TerminalShell(term, () => commandRef.current, () => interruptRef.current())
    shell.write(WELCOME)
    shell.showPrompt()
    readyRef.current(shell)

    return () => {
      observer.disconnect()
      term.dispose()
    }
  }, [])

  return (
    <div className="flex h-full flex-col bg-ide-bg">
      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-ide-border/70 bg-ide-panel px-4 text-sm font-semibold text-ide-text">
        <span aria-hidden="true" className="size-2 rounded-full bg-ide-success" />
        Terminal
      </div>
      <div ref={containerRef} className="min-h-0 flex-1 px-4 py-3" />
    </div>
  )
}
