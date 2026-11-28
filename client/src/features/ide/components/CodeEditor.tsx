import Editor, { type BeforeMount } from '@monaco-editor/react'
import type { CodeFile } from '../useWorkspace'
import FileIcon from './FileIcon'

interface CodeEditorProps {
  files: CodeFile[]
  activeFile: string
  onOpen: (name: string) => void
  onChange: (name: string, content: string) => void
}

const defineTheme: BeforeMount = (monaco) => {
  monaco.editor.defineTheme('kodee-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [],
    colors: { 'editor.background': '#1e1f22', 'editorGutter.background': '#1e1f22' },
  })
}

export default function CodeEditor({ files, activeFile, onOpen, onChange }: CodeEditorProps) {
  const current = files.find((file) => file.name === activeFile)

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
      </div>
      <div className="min-h-0 flex-1">
        {current && (
          <Editor
            path={current.name}
            language="python"
            theme="kodee-dark"
            value={current.content}
            beforeMount={defineTheme}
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
