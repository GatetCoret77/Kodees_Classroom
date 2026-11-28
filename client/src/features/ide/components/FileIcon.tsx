interface FileIconProps {
  name: string
}

export default function FileIcon({ name }: FileIconProps) {
  const isPython = name.endsWith('.py')
  return (
    <span
      className={`flex h-4 w-5 items-center justify-center rounded-sm font-mono text-[9px] font-bold ${
        isPython ? 'bg-sky-500/20 text-sky-300' : 'bg-ide-muted/20 text-ide-muted'
      }`}
    >
      {isPython ? 'py' : '··'}
    </span>
  )
}
