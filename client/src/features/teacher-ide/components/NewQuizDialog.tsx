import { type FormEvent, useEffect, useRef, useState } from 'react'

interface NewQuizDialogProps {
  open: boolean
  creating: boolean
  onClose: () => void
  onCreate: (title: string) => void
}

/** Finestra per posar el nom d'un test nou (amb <dialog>: Esc tanca i el fons queda bloquejat). */
export default function NewQuizDialog({ open, creating, onClose, onCreate }: NewQuizDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [title, setTitle] = useState('')

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      setTitle('')
      dialog.showModal()
    }
    if (!open && dialog.open) dialog.close()
  }, [open])

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (title.trim() && !creating) onCreate(title.trim())
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="new-quiz-dialog-title"
      onClose={onClose}
      // Clic fora de la finestra (al fons): tancar
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className="m-auto w-full max-w-md rounded-3xl border border-ide-border bg-ide-panel p-0 text-ide-text shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      <form onSubmit={submit} className="p-7">
        <p className="font-mono text-xs font-semibold tracking-[0.18em] text-ide-accent">NUEVO TEST</p>
        <h2 id="new-quiz-dialog-title" className="mt-2 text-2xl font-semibold text-ide-text">
          Nuevo test
        </h2>
        <p className="mt-2 text-sm leading-6 text-ide-muted">Ponle un nombre. Después le añadirás los problemas.</p>
        <label htmlFor="new-quiz-title" className="mt-6 block text-sm font-medium text-ide-text">
          Nombre del test
        </label>
        <input
          id="new-quiz-title"
          autoFocus
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={120}
          placeholder="P. ej. Bucles 1.º ESO"
          className="mt-2 h-12 w-full rounded-xl border border-ide-border bg-ide-bg px-4 text-sm text-ide-text outline-none placeholder:text-ide-muted focus:border-ide-accent focus:ring-4 focus:ring-ide-accent/15"
        />
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-ide-border px-4 py-2.5 text-sm font-semibold text-ide-text transition hover:bg-ide-hover"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={!title.trim() || creating}
            className="rounded-xl bg-ide-accent px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {creating ? 'Creando…' : 'Crear el test'}
          </button>
        </div>
      </form>
    </dialog>
  )
}
