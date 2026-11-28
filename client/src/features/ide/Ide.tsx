import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Group, Panel, Separator, usePanelRef } from 'react-resizable-panels'
import type { CodeError, CodeFile } from '../../types'
import { type TerminalOutput, executeCommand } from './commands'
import CheckButton from './components/CheckButton'
import CodeEditor from './components/CodeEditor'
import TerminalPanel from './components/TerminalPanel'
import { pythonRunner } from '../../lib/python-runner/pythonRunner'
import type { TerminalShell } from './terminalShell'
import type { Workspace } from './useWorkspace'

const RED = '\x1b[38;2;247;84;100m'
const GREY = '\x1b[38;2;140;143;150m'
const GREEN = '\x1b[38;2;95;184;101m'
const RESET = '\x1b[0m'

const NO_ERRORS: CodeError[] = []

export interface FinishedRun {
  files: CodeFile[]
  stdout: string
  failed: boolean
}

export type CheckVerdict = 'solved' | 'not-solved' | 'unavailable'

/** Resultado de una comprobación: se escribe en la terminal y se resume junto al botón */
export interface CheckFeedback {
  verdict: CheckVerdict
  message: string
}

const VERDICT_COLORS: Record<CheckVerdict, string> = { solved: GREEN, 'not-solved': RED, unavailable: GREY }
const NOT_FINISHED_MESSAGE = 'El programa no ha terminado bien, así que no se ha podido comprobar.'
const ALREADY_SOLVED_MESSAGE = 'Ya has resuelto este ejercicio. Espera al profesor: ¡pronto llegará el siguiente!'

export interface SidePanelControls {
  minimized: boolean
  onToggleMinimized: () => void
}

interface IdeProps {
  workspace: Workspace
  /** Contenido opcional en la barra de pestañas, como el perfil del alumno */
  toolbarContent?: ReactNode
  /** Errores a marcar en el editor (los usa el IDE del profesor) */
  errorMarkers?: CodeError[]
  /** Xat de la classe a l'esquerra de l'editor */
  renderLeftPanel: (controls: SidePanelControls) => ReactNode
  /** Panel de la derecha: pistas para el alumno, chat con la IA para el profesor */
  renderSidePanel: (controls: SidePanelControls) => ReactNode
  /** Si se pasa, aparece el botón "Comprobar": ejecuta el programa y lo envía a corregir */
  onCheck?: (run: FinishedRun) => Promise<CheckFeedback>
  /** Ejercicio ya resuelto: no se puede volver a comprobar */
  solved?: boolean
  /** Capa encima del editor y la terminal (p. ej. "esperant el professor") */
  editorOverlay?: ReactNode
}

/** IDE compartido: editor + terminal a la izquierda y un panel lateral minimizable a la derecha. */
export default function Ide({ workspace, toolbarContent, errorMarkers = NO_ERRORS, renderLeftPanel, renderSidePanel, onCheck, solved = false, editorOverlay }: IdeProps) {
  const shellRef = useRef<TerminalShell | null>(null)
  const leftPanelRef = usePanelRef()
  const sidePanelRef = usePanelRef()
  const [leftPanelMinimized, setLeftPanelMinimized] = useState(false)
  const [sidePanelMinimized, setSidePanelMinimized] = useState(false)
  const [checking, setChecking] = useState(false)
  const [verdict, setVerdict] = useState<CheckVerdict | null>(null)

  // Si el código cambia, el resultado de la última comprobación ya no vale
  useEffect(() => setVerdict(null), [workspace.files])

  const toggleSidePanel = () => {
    if (sidePanelRef.current?.isCollapsed()) sidePanelRef.current.expand()
    else sidePanelRef.current?.collapse()
  }

  const toggleLeftPanel = () => {
    if (leftPanelRef.current?.isCollapsed()) leftPanelRef.current.expand()
    else leftPanelRef.current?.collapse()
  }

  const out: TerminalOutput = useMemo(
    () => ({
      write: (text) => shellRef.current?.write(text),
      error: (text) => shellRef.current?.write(`${RED}${text}${RESET}`),
      info: (text) => shellRef.current?.write(`${GREY}${text}${RESET}`),
    }),
    [],
  )

  /** Ejecuta un fichero mostrando la salida en la terminal y devuelve lo que ha escrito. */
  const runProgram = async (fileName: string) => {
    if (!pythonRunner.isReady) out.info('Cargando Python...\n')
    let stdout = ''
    const onStdout = (text: string) => {
      stdout += text
      out.write(text)
    }
    const outcome = await pythonRunner.run(workspace.files, fileName, { onStdout, onStderr: out.error })
    if (outcome.error) out.error(outcome.error.text)
    if (outcome.status === 'timeout') out.error('Detenido tras 10 segundos (posible bucle infinito).\n')
    if (outcome.status === 'stopped') out.info('^C Ejecución detenida.\n')
    return { stdout, status: outcome.status }
  }

  const checkProgram = async () => {
    if (!onCheck || checking) return
    if (solved) return out.info(`${ALREADY_SOLVED_MESSAGE}\n`)
    const entry = workspace.files.some((file) => file.name === 'main.py') ? 'main.py' : workspace.activeFile
    if (!entry) return
    const files = workspace.files
    setChecking(true)
    const run = await runProgram(entry)
    const finished = run.status === 'ok' || run.status === 'error'
    const feedback: CheckFeedback = finished
      ? await onCheck({ files, stdout: run.stdout, failed: run.status === 'error' })
      : { verdict: 'not-solved', message: NOT_FINISHED_MESSAGE }
    shellRef.current?.write(`${VERDICT_COLORS[feedback.verdict]}${feedback.message}${RESET}\n`)
    setVerdict(feedback.verdict)
    setChecking(false)
  }

  const handleCommand = (line: string) =>
    executeCommand(line, {
      files: workspace.files,
      activeFile: workspace.activeFile,
      out,
      runFile: async (fileName) => {
        await runProgram(fileName)
      },
      clear: () => shellRef.current?.clear(),
      check: onCheck && checkProgram,
    })

  const handleTerminalReady = useCallback((shell: TerminalShell) => {
    shellRef.current = shell
    pythonRunner.warmUp()
  }, [])

  return (
    <div className="h-screen bg-[#17171c] p-3 font-sans text-ide-text">
      <Group orientation="horizontal" className="h-full">
        <Panel
          panelRef={leftPanelRef}
          defaultSize="22"
          minSize="18"
          collapsible
          collapsedSize="56px"
          className="min-w-0 overflow-hidden rounded-3xl border border-ide-border/80 bg-ide-panel shadow-[0_12px_30px_rgba(0,0,0,0.22)]"
          onResize={() => setLeftPanelMinimized(leftPanelRef.current?.isCollapsed() ?? false)}
        >
          {renderLeftPanel({ minimized: leftPanelMinimized, onToggleMinimized: toggleLeftPanel })}
        </Panel>
        <ResizeHandle orientation="vertical" />
        <Panel defaultSize="50" minSize="35" className="relative min-w-0">
          {editorOverlay}
          <Group orientation="vertical" className="h-full">
            <Panel defaultSize="65" minSize="20" className="min-h-0 overflow-hidden rounded-3xl border border-ide-border/80 bg-ide-bg shadow-[0_12px_30px_rgba(0,0,0,0.22)]">
              <CodeEditor
                files={workspace.files}
                activeFile={workspace.activeFile}
                onOpen={workspace.openFile}
                onChange={workspace.updateFile}
                errorMarkers={errorMarkers}
                toolbar={(toolbarContent || onCheck) && (
                  <>
                    {toolbarContent}
                    {onCheck && <CheckButton checking={checking} solved={solved} verdict={verdict} onCheck={() => void shellRef.current?.execute('comprobar')} />}
                  </>
                )}
              />
            </Panel>
            <ResizeHandle orientation="horizontal" />
            <Panel defaultSize="35" minSize="10" className="min-h-0 overflow-hidden rounded-3xl border border-ide-border/80 bg-ide-bg shadow-[0_12px_30px_rgba(0,0,0,0.22)]">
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
          className="min-w-0 overflow-hidden rounded-3xl border border-ide-border/80 bg-ide-panel shadow-[0_12px_30px_rgba(0,0,0,0.22)]"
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
  const isVertical = orientation === 'vertical'
  const size = isVertical ? 'w-3' : 'h-3'
  const gripSize = isVertical ? 'h-12 w-1' : 'h-1 w-12'
  const cursor = isVertical ? 'cursor-col-resize' : 'cursor-row-resize'
  return (
    <Separator
      className={`group flex ${size} ${cursor} shrink-0 items-center justify-center bg-transparent`}
    >
      <div className={`${gripSize} rounded-full bg-ide-border transition-colors group-hover:bg-ide-muted group-data-[separator=active]:bg-ide-accent`} />
    </Separator>
  )
}
