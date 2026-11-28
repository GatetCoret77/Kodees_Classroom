import { useCallback, useState } from 'react'

export interface CodeFile {
  name: string
  content: string
}

export interface Workspace {
  files: CodeFile[]
  activeFile: string
  openFile: (name: string) => void
  updateFile: (name: string, content: string) => void
}

/** Estado de los ficheros que el alumno está editando. */
export function useWorkspace(initialFiles: CodeFile[]): Workspace {
  const [files, setFiles] = useState(initialFiles)
  const [activeFile, setActiveFile] = useState(initialFiles[0]?.name ?? '')

  const updateFile = useCallback((name: string, content: string) => {
    setFiles((current) => current.map((file) => (file.name === name ? { ...file, content } : file)))
  }, [])

  return { files, activeFile, openFile: setActiveFile, updateFile }
}
