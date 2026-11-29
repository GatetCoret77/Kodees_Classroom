import kodeeHead from '../../../../../assets/images/KodeeStudent.png'

interface HomeHeaderProps {
  onCreateRoom: () => void
}

export default function HomeHeader({ onCreateRoom }: HomeHeaderProps) {
  return (
    <header className="border-b border-ide-border/70 bg-ide-panel/80">
      <div className="mx-auto flex h-[76px] max-w-6xl items-center justify-between px-6">
        <a href="/" aria-label="Kodee’s Classroom, inicio" className="flex items-center gap-3">
          <span aria-hidden="true" className="grid size-9 place-items-center rounded-xl bg-ide-bg">
            <img src={kodeeHead} alt="" className="size-8 object-contain" />
          </span>
          <span className="text-sm font-semibold tracking-tight text-ide-text">Kodee’s Classroom</span>
        </a>

        <div className="flex items-center gap-3">
          <a
            href="https://www.jetbrains.com/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center rounded-xl px-2.5 py-1.5 transition hover:bg-ide-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ide-accent"
          >
            <img src="/jetbrains-logo.png" alt="JetBrains" className="h-5 w-auto" />
          </a>
          <button
            type="button"
            onClick={onCreateRoom}
            className="rounded-xl border border-ide-border bg-ide-bg/40 px-4 py-2.5 text-sm font-semibold text-ide-text transition hover:border-ide-accent/70 hover:bg-ide-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ide-accent"
          >
            Crear clase
          </button>
        </div>
      </div>
    </header>
  )
}
