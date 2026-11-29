import { Check } from 'lucide-react'
import type { ChatEntry } from '../useTeacherAssistant'

interface ChatBubbleProps {
  entry: ChatEntry
}

export default function ChatBubble({ entry }: ChatBubbleProps) {
  if (entry.role === 'user') {
    return <li className="ml-8 rounded-lg bg-ide-accent px-3 py-2 text-sm leading-relaxed text-white">{entry.content}</li>
  }

  return (
    <li className="mr-4 space-y-2 rounded-lg bg-ide-bg px-3 py-2 text-sm leading-relaxed">
      <p className={entry.failed ? 'text-ide-error' : undefined}>{entry.content}</p>
      {entry.changedFiles && entry.changedFiles.length > 0 && (
        <p className="flex items-center gap-1 text-xs text-ide-success">
          <Check aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.5} />
          Código actualizado: {entry.changedFiles.join(', ')}
        </p>
      )}
      {entry.studentHints && entry.studentHints.length > 0 && (
        <div className="border-t border-ide-border pt-2 text-xs">
          <p className="mb-1 font-semibold text-ide-muted">Pistas que verán los alumnos:</p>
          <ol className="list-decimal space-y-1 pl-4 text-ide-muted">
            {entry.studentHints.map((hint) => (
              <li key={hint}>{hint}</li>
            ))}
          </ol>
        </div>
      )}
      {entry.errors && entry.errors.length > 0 && (
        <ul className="space-y-1.5 border-t border-ide-border pt-2">
          {entry.errors.map((error, index) => (
            <li key={index} className="flex gap-2 text-xs">
              <span className="shrink-0 rounded bg-ide-error/20 px-1.5 py-0.5 font-mono text-ide-error">
                {error.file}:{error.line}
              </span>
              <span className="text-ide-muted">{error.message}</span>
            </li>
          ))}
        </ul>
      )}
    </li>
  )
}
