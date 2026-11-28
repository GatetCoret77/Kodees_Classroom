import { useState, type FormEvent } from 'react'

interface StudentJoinCardProps {
  onJoin: (room: string, name: string) => void
  onBack: () => void
}

export default function StudentJoinCard({ onJoin, onBack }: StudentJoinCardProps) {
  const [room, setRoom] = useState('')
  const [name, setName] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (room && name) onJoin(room, name)
  }

  return (
    <section aria-labelledby="join-room-title" className="w-full max-w-[590px] rounded-[28px] border border-[#e8e1d3] bg-white p-6 shadow-[0_16px_48px_-32px_rgba(37,33,45,0.45)] sm:p-8">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-black uppercase tracking-[0.15em] text-[#7952df]">Alumnat</p>
          <h2 id="join-room-title" className="mt-1 text-2xl font-black tracking-tight">Entra a classe</h2>
        </div>
        <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#fff0bf] text-2xl">🎒</span>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid gap-3 sm:grid-cols-[0.85fr_1.15fr]">
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-[#57515e]">Codi de classe</span>
            <input
              required
              autoComplete="off"
              className="h-12 w-full rounded-xl border border-[#d8d1df] bg-[#fffdf7] px-4 font-mono text-sm font-bold uppercase tracking-[0.12em] outline-none transition placeholder:font-medium placeholder:tracking-normal focus:border-[#7952df] focus:ring-4 focus:ring-[#7952df]/15"
              placeholder="EX. K4D8"
              value={room}
              onChange={(event) => setRoom(event.target.value.toUpperCase())}
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-[#57515e]">El teu nom</span>
            <input
              required
              autoComplete="given-name"
              className="h-12 w-full rounded-xl border border-[#d8d1df] bg-[#fffdf7] px-4 text-sm font-medium outline-none transition placeholder:text-[#8a8292] focus:border-[#7952df] focus:ring-4 focus:ring-[#7952df]/15"
              placeholder="El teu nom"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={!room || !name}
          className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#8059e8] px-5 text-sm font-extrabold text-white transition hover:bg-[#6e47d2] disabled:cursor-not-allowed disabled:bg-[#e7e3eb] disabled:text-[#6a6470] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7952df]"
        >
          Entrar a classe <span aria-hidden="true">→</span>
        </button>
      </form>

      <button type="button" onClick={onBack} className="mt-5 w-full text-center text-sm font-bold text-[#61596b] transition hover:text-[#7952df] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7952df]">
        ← Tornar a triar
      </button>
    </section>
  )
}