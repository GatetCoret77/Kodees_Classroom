interface HomeHeaderProps {
  onCreateRoom: () => void
}

export default function HomeHeader({ onCreateRoom }: HomeHeaderProps) {
  return (
    <header className="border-b border-white/10">
      <div className="mx-auto flex h-[76px] max-w-6xl items-center justify-between px-6">
        <a href="/" aria-label="Kodee’s Classroom, inici" className="flex items-center gap-3">
          <span aria-hidden="true" className="relative grid size-9 place-items-center rounded-lg bg-[#7952df] font-mono text-sm font-bold text-white">
            K<span className="absolute right-1 top-1 size-1.5 rounded-full bg-[#ff6b3d]" />
          </span>
          <span className="text-sm font-semibold tracking-tight text-white">Kodee’s Classroom</span>
        </a>

        <div className="flex items-center gap-3">
          <a
            href="https://www.jetbrains.com/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center rounded-md px-2.5 py-1.5 transition hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9b7af0]"
          >
            <img src="/jetbrains-logo.png" alt="JetBrains" className="h-5 w-auto" />
          </a>
          <button
            type="button"
            onClick={onCreateRoom}
            className="rounded-lg border border-white/15 px-4 py-2.5 text-sm font-semibold text-white transition hover:border-[#9b7af0] hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9b7af0]"
          >
            Crear classe
          </button>
        </div>
      </div>
    </header>
  )
}
