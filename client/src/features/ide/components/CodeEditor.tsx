import Editor, { type BeforeMount, type Monaco } from '@monaco-editor/react'
import { type ReactNode, useCallback, useEffect, useRef } from 'react'
import type { CodeError, CodeFile } from '../../../types'
import FileIcon from './FileIcon'

interface CodeEditorProps {
  files: CodeFile[]
  activeFile: string
  onOpen: (name: string) => void
  onChange: (name: string, content: string) => void
  errorMarkers: CodeError[]
  /** Acciones a la derecha de las pestañas (p. ej. el botón de comprobar) */
  toolbar?: ReactNode
}

const MARKER_OWNER = 'kodee-errors'

const defineTheme: BeforeMount = (monaco) => {
  monaco.editor.defineTheme('kodee-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [],
    colors: { 'editor.background': '#1e1f22', 'editorGutter.background': '#1e1f22' },
  })
}

export default function CodeEditor({ files, activeFile, onOpen, onChange, errorMarkers, toolbar }: CodeEditorProps) {
  const current = files.find((file) => file.name === activeFile)
  const monacoRef = useRef<Monaco | null>(null)

  const applyMarkers = useCallback(() => {
    if (monacoRef.current) setErrorMarkers(monacoRef.current, errorMarkers)
  }, [errorMarkers])

  // También al cambiar de fichero o de contenido: Monaco crea el modelo de cada fichero al abrirlo
  useEffect(applyMarkers, [applyMarkers, activeFile, files])

  return (
    <div className="flex h-full flex-col bg-ide-bg">
      <div className="flex h-9 shrink-0 items-end border-b border-ide-border bg-ide-panel">
        {files.map((file) => (
          <button
            key={file.name}
            onClick={() => onOpen(file.name)}
            className={`flex h-full items-center gap-2 border-r border-ide-border px-3 text-sm ${
              file.name === activeFile ? 'border-b-2 border-b-ide-accent bg-ide-bg text-white' : 'text-ide-muted hover:bg-ide-hover'
            }`}
          >
            <FileIcon name={file.name} />
            {file.name}
          </button>
        ))}
        {toolbar && <div className="ml-auto flex h-full items-center">{toolbar}</div>}
      </div>
      <div className="min-h-0 flex-1">
        {current && (
          <Editor
            path={current.name}
            language="python"
            theme="kodee-dark"
            value={current.content}
            beforeMount={defineTheme}
            onMount={(_editor, monaco) => {
              monacoRef.current = monaco
              applyMarkers()
            }}
            onChange={(value) => onChange(current.name, value ?? '')}
            options={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 14,
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              automaticLayout: true,
              padding: { top: 12 },
              tabSize: 4,
            }}
          />
        )}
      </div>
    </div>
  )
}

function setErrorMarkers(monaco: Monaco, errors: CodeError[]) {
  for (const model of monaco.editor.getModels()) {
    const markers = errors
      .filter((error) => monaco.Uri.parse(error.file).toString() === model.uri.toString())
      .map((error) => {
        const line = Math.min(Math.max(error.line, 1), model.getLineCount())
        return {
          severity: monaco.MarkerSeverity.Error,
          message: error.message,
          startLineNumber: line,
          startColumn: model.getLineFirstNonWhitespaceColumn(line) || 1,
          endLineNumber: line,
          endColumn: model.getLineMaxColumn(line),
        }
      })
    monaco.editor.setModelMarkers(model, MARKER_OWNER, markers)
  }
}
