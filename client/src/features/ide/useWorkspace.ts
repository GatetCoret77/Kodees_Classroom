import { useCallback, useState } from 'react'
import type { CodeFile } from '../../types'

export interface Workspace {
  files: CodeFile[]
  activeFile: string
  openFile: (name: string) => void
  updateFile: (name: string, content: string) => void
  replaceFiles: (files: CodeFile[]) => void
}

/** Estado de los ficheros que se están editando en el IDE. */
export function useWorkspace(initialFiles: CodeFile[]): Workspace {
  const [files, setFiles] = useState(initialFiles)
  const [activeFile, setActiveFile] = useState(initialFiles[0]?.name ?? '')

  const updateFile = useCallback((name: string, content: string) => {
    setFiles((current) => current.map((file) => (file.name === name ? { ...file, content } : file)))
  }, [])

  const replaceFiles = useCallback((nextFiles: CodeFile[]) => {
    setFiles(nextFiles)
    setActiveFile((current) => (nextFiles.some((file) => file.name === current) ? current : (nextFiles[0]?.name ?? '')))
  }, [])

  return { files, activeFile, openFile: setActiveFile, updateFile, replaceFiles }
}
