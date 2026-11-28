import { useEffect, useState } from 'react'
import type { FaqItem } from '../../../types'
import { fetchFaq } from '../fetchFaq'

export default function FaqList() {
  const [items, setItems] = useState<FaqItem[]>([])
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    fetchFaq()
      .then((loaded) => !cancelled && setItems(loaded))
      .catch((error: Error) => !cancelled && setLoadError(error.message))
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-3">
      {loadError && <p className="text-sm text-ide-error">{loadError}</p>}
      {items.map((item) => (
        <details key={item.question} className="group rounded-lg bg-ide-bg open:ring-1 open:ring-ide-border">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-medium hover:bg-ide-hover">
            {item.question}
            <span aria-hidden="true" className="text-ide-muted transition-transform group-open:rotate-90">
              ›
            </span>
          </summary>
          <div className="space-y-2 px-3 pb-3 text-sm leading-relaxed text-ide-muted">
            <p>{item.answer}</p>
            {item.code && (
              <pre className="overflow-x-auto rounded-md border border-ide-border bg-ide-panel px-3 py-2 font-mono text-xs text-ide-text">
                {item.code}
              </pre>
            )}
          </div>
        </details>
      ))}
    </div>
  )
}
