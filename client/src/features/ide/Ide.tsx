import { type ReactNode, useCallback, useMemo, useRef, useState } from 'react'
import { Group, Panel, Separator, usePanelRef } from 'react-resizable-panels'
import type { CodeError } from '../../types'
import { type TerminalOutput, executeCommand } from './commands'
import CodeEditor from './components/CodeEditor'
import TerminalPanel from './components/TerminalPanel'
import { pythonRunner } from './runner/pythonRunner'
import type { TerminalShell } from './terminalShell'
import type { Workspace } from './useWorkspace'

const RED = '\x1b[38;2;247;84;100m'
const GREY = '\x1b[38;2;140;143;150m'
const RESET = '\x1b[0m'

const NO_ERRORS: CodeError[] = []

export interface SidePanelControls {
  minimized: boolean
  onToggleMinimized: () => void
}

interface IdeProps {
  workspace: Workspace
  /** Errores a marcar en el editor (los usa el IDE del profesor) */
  errorMarkers?: CodeError[]
  /** Panel de la derecha: pistas para el alumno, chat con la IA para el profesor */
  renderSidePanel: (controls: SidePanelControls) => ReactNode
}

/** IDE compartido: editor + terminal a la izquierda y un panel lateral minimizable a la derecha. */
export default function Ide({ workspace, errorMarkers = NO_ERRORS, renderSidePanel }: IdeProps) {
  const shellRef = useRef<TerminalShell | null>(null)
  const sidePanelRef = usePanelRef()
  const [sidePanelMinimized, setSidePanelMinimized] = useState(false)

  const toggleSidePanel = () => {
    if (sidePanelRef.current?.isCollapsed()) sidePanelRef.current.expand()
    else sidePanelRef.current?.collapse()
  }

  const out: TerminalOutput = useMemo(
    () => ({
      write: (text) => shellRef.current?.write(text),
      error: (text) => shellRef.current?.write(`${RED}${text}${RESET}`),
      info: (text) => shellRef.current?.write(`${GREY}${text}${RESET}`),
    }),
    [],
  )

  const runFile = async (fileName: string) => {
    if (!pythonRunner.isReady) out.info('Carregant Python...\n')
    const outcome = await pythonRunner.run(workspace.files, fileName, { onStdout: out.write, onStderr: out.error })
    if (outcome.error) out.error(outcome.error.text)
    if (outcome.status === 'timeout') out.error('Aturat després de 10 segons (possible bucle infinit).\n')
    if (outcome.status === 'stopped') out.info('^C Execució aturada.\n')
  }

  const handleCommand = (line: string) =>
    executeCommand(line, {
      files: workspace.files,
      activeFile: workspace.activeFile,
      out,
      runFile,
      clear: () => shellRef.current?.clear(),
    })

  const handleTerminalReady = useCallback((shell: TerminalShell) => {
    shellRef.current = shell
    pythonRunner.warmUp()
  }, [])

  return (
    <div className="h-screen bg-ide-bg font-sans text-ide-text">
      <Group orientation="horizontal" className="h-full">
        <Panel defaultSize="72" minSize="40">
          <Group orientation="vertical" className="h-full">
            <Panel defaultSize="65" minSize="20">
              <CodeEditor
                files={workspace.files}
                activeFile={workspace.activeFile}
                onOpen={workspace.openFile}
                onChange={workspace.updateFile}
                errorMarkers={errorMarkers}
              />
            </Panel>
            <ResizeHandle orientation="horizontal" />
            <Panel defaultSize="35" minSize="10">
              <TerminalPanel onCommand={handleCommand} onInterrupt={() => pythonRunner.stop()} onReady={handleTerminalReady} />
            </Panel>
          </Group>
        </Panel>
        <ResizeHandle orientation="vertical" />
        <Panel
          panelRef={sidePanelRef}
          defaultSize="28"
          minSize="18"
          collapsible
          collapsedSize="64px"
          // También se minimiza arrastrando el separador, así que el estado se lee del panel
          onResize={() => setSidePanelMinimized(sidePanelRef.current?.isCollapsed() ?? false)}
        >
          {renderSidePanel({ minimized: sidePanelMinimized, onToggleMinimized: toggleSidePanel })}
        </Panel>
      </Group>
    </div>
  )
}

function ResizeHandle({ orientation }: { orientation: 'vertical' | 'horizontal' }) {
  const size = orientation === 'vertical' ? 'w-1' : 'h-1'
  return <Separator className={`${size} bg-ide-border transition-colors hover:bg-ide-accent data-[separator=active]:bg-ide-accent`} />
}
