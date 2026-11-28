import { useCallback, useMemo, useRef, useState } from 'react'
import { Group, Panel, Separator, usePanelRef } from 'react-resizable-panels'
import TutorPanel from '../tutor/components/TutorPanel'
import { type TerminalOutput, executeCommand } from './commands'
import CodeEditor from './components/CodeEditor'
import TerminalPanel from './components/TerminalPanel'
import { pythonRunner } from './runner/pythonRunner'
import { SAMPLE_FILES } from './sampleFiles'
import type { TerminalShell } from './terminalShell'
import { useWorkspace } from './useWorkspace'

const RED = '\x1b[38;2;247;84;100m'
const GREY = '\x1b[38;2;140;143;150m'
const RESET = '\x1b[0m'

interface StudentIdeProps {
  levelId: string
}

/** Vista del alumno: editor + terminal a la izquierda, panel de pistas a la derecha. */
export default function StudentIde({ levelId }: StudentIdeProps) {
  const workspace = useWorkspace(SAMPLE_FILES)
  const shellRef = useRef<TerminalShell | null>(null)
  const hintsPanelRef = usePanelRef()
  const [hintsMinimized, setHintsMinimized] = useState(false)

  const toggleHintsMinimized = () => {
    if (hintsPanelRef.current?.isCollapsed()) hintsPanelRef.current.expand()
    else hintsPanelRef.current?.collapse()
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
          panelRef={hintsPanelRef}
          defaultSize="28"
          minSize="18"
          collapsible
          collapsedSize="64px"
          // También se minimiza arrastrando el separador, así que el estado se lee del panel
          onResize={() => setHintsMinimized(hintsPanelRef.current?.isCollapsed() ?? false)}
        >
          <TutorPanel levelId={levelId} minimized={hintsMinimized} onToggleMinimized={toggleHintsMinimized} />
        </Panel>
      </Group>
    </div>
  )
}

function ResizeHandle({ orientation }: { orientation: 'vertical' | 'horizontal' }) {
  const size = orientation === 'vertical' ? 'w-1' : 'h-1'
  return <Separator className={`${size} bg-ide-border transition-colors hover:bg-ide-accent data-[separator=active]:bg-ide-accent`} />
}
