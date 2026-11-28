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
      className="m-auto w-full max-w-md rounded-2xl border border-white/10 bg-[#18151f] p-0 text-[#f7f5fa] shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      <form onSubmit={submit} className="p-6">
        <h2 id="new-quiz-dialog-title" className="text-xl font-semibold text-white">
          Nuevo test
        </h2>
        <p className="mt-1 text-sm text-[#a5a0ad]">Ponle un nombre. Después le añadirás los problemas.</p>
        <label htmlFor="new-quiz-title" className="mt-5 block text-sm font-medium text-[#a5a0ad]">
          Nombre del test
        </label>
        <input
          id="new-quiz-title"
          autoFocus
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={120}
          placeholder="P. ej. Bucles 1.º ESO"
          className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#100e14] px-4 py-2.5 text-sm text-white outline-none placeholder:text-[#625d69] focus:border-[#9b7af0]"
        />
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/15 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/5"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={!title.trim() || creating}
            className="rounded-lg bg-[#7952df] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#8967e7] disabled:opacity-40"
          >
            {creating ? 'Creando…' : 'Crear el test'}
          </button>
        </div>
      </form>
    </dialog>
  )
}
