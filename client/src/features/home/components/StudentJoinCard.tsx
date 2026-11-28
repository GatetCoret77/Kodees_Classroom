import { useState, type FormEvent } from 'react'
import ainaImage from '../../../../../assets/images/Aina.png'
import albaImage from '../../../../../assets/images/Alba.png'
import bielImage from '../../../../../assets/images/Biel.png'
import jordiImage from '../../../../../assets/images/Jordi.png'
import laiaImage from '../../../../../assets/images/Laia.png'
import nuriaImage from '../../../../../assets/images/Nuria.png'
import pauImage from '../../../../../assets/images/Pau.png'
import kodeeImage from '../../../../../assets/images/KodeeClassroom.png'

const STUDENT_PROFILES = [
  { name: 'Aina', image: ainaImage },
  { name: 'Alba', image: albaImage },
  { name: 'Biel', image: bielImage },
  { name: 'Jordi', image: jordiImage },
  { name: 'Laia', image: laiaImage },
  { name: 'Núria', image: nuriaImage },
  { name: 'Pau', image: pauImage },
] as const

interface StudentJoinCardProps {
  onJoin: (room: string, name: string, profileImage: string) => void
}

export default function StudentJoinCard({ onJoin }: StudentJoinCardProps) {
  const [step, setStep] = useState<'code' | 'profile'>('code')
  const [room, setRoom] = useState('')
  const [name, setName] = useState('')
  const [selectedProfile, setSelectedProfile] = useState<string>(STUDENT_PROFILES[0].image)
  const [isAvatarPickerOpen, setIsAvatarPickerOpen] = useState(false)

  const handleCodeSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (room.trim()) {
      setRoom(room.trim().toUpperCase())
      setStep('profile')
    }
  }

  const handleProfileSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (room && name.trim() && selectedProfile) onJoin(room, name.trim(), selectedProfile)
  }

  return (
    <div className="flex w-full flex-col items-center justify-center gap-4 lg:flex-row lg:gap-10">
      {step === 'code' && (
        <img
          src={kodeeImage}
          alt="Kodee, la mascota de Kodee’s Classroom"
          className="w-56 shrink-0 object-contain sm:w-64 lg:w-[420px]"
        />
      )}
      <section aria-labelledby="join-room-title" className="w-full max-w-[520px] rounded-2xl border border-white/10 bg-[#18151f] p-6 shadow-[0_24px_80px_-40px_rgba(0,0,0,0.9)] sm:p-10">
        {step === 'code' ? (
          <>
            <div role="group" className="mb-9 flex items-center justify-between" aria-label="Pas 1 de 2">
              <span className="font-mono text-xs font-medium tracking-wide text-[#a5a0ad]">01 <span className="text-[#625d69]">/ 02</span></span>
              <div className="flex gap-1.5" aria-hidden="true">
                <span className="h-1 w-7 rounded-full bg-[#9b7af0]" />
                <span className="h-1 w-7 rounded-full bg-white/20" />
              </div>
            </div>
            <h1 id="join-room-title" className="text-3xl font-semibold tracking-tight sm:text-4xl">Codi de classe</h1>
            <form onSubmit={handleCodeSubmit} className="mt-8">
              <label htmlFor="room-code" className="sr-only">Codi de classe</label>
              <input
                id="room-code"
                required
                autoFocus
                autoComplete="off"
                className="h-[62px] w-full rounded-xl border border-white/15 bg-[#100e14] px-5 text-center font-mono text-xl font-semibold uppercase tracking-[0.24em] text-white outline-none transition placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:tracking-normal placeholder:text-[#77717f] focus:border-[#9b7af0] focus:ring-4 focus:ring-[#7952df]/20"
                placeholder="Introdueix el codi"
                value={room}
                onChange={(event) => setRoom(event.target.value.toUpperCase())}
              />
              <button
                type="submit"
                disabled={!room.trim()}
                className="mt-4 flex h-12 w-full items-center justify-center rounded-xl bg-[#7952df] px-5 text-sm font-semibold text-white transition hover:bg-[#8967e7] disabled:cursor-not-allowed disabled:bg-[#413552] disabled:text-[#aaa3b5] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b59df5]"
              >
                Continua
              </button>
            </form>
          </>
        ) : (
          <>
            <div className="mb-3 flex justify-end">
              <button
                type="button"
                aria-label="Torna al codi de classe"
                title="Torna al codi de classe"
                onClick={() => setStep('code')}
                className="grid size-8 place-items-center rounded-full text-[#aaa4b2] transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b59df5]"
              >
                <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="m18 6-12 12M6 6l12 12" />
                </svg>
              </button>
            </div>
            <h1 id="join-room-title" className="sr-only">El teu perfil</h1>
            <form onSubmit={handleProfileSubmit}>
              <div className="relative mb-6 flex flex-col items-center">
                <span className="grid size-16 place-items-center rounded-full border border-white/10 bg-[#100e14]">
                  <img src={selectedProfile} alt="" className="size-12 object-contain" />
                </span>
                <button
                  type="button"
                  aria-expanded={isAvatarPickerOpen}
                  aria-controls="student-profile-list"
                  onClick={() => setIsAvatarPickerOpen((open) => !open)}
                  className="mt-2 rounded-sm text-sm font-medium text-[#b59df5] transition hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b59df5]"
                >
                  Cambiar avatar
                </button>
                <fieldset
                  id="student-profile-list"
                  hidden={!isAvatarPickerOpen}
                  className="absolute left-1/2 top-full z-20 mt-2 w-max -translate-x-1/2 rounded-xl border border-white/10 bg-[#18151f] p-3 shadow-xl"
                >
                  <legend className="sr-only">Tria un avatar</legend>
                  <div role="radiogroup" aria-label="Avatares disponibles" className="grid grid-cols-4 gap-2">
                    {STUDENT_PROFILES.map((profile) => (
                      <label key={profile.name} className="group flex cursor-pointer justify-center">
                        <input
                          type="radio"
                          name="studentProfile"
                          value={profile.image}
                          aria-label={`Avatar ${profile.name}`}
                          checked={selectedProfile === profile.image}
                          onChange={() => {
                            setSelectedProfile(profile.image)
                            setIsAvatarPickerOpen(false)
                          }}
                          className="peer sr-only"
                        />
                        <span
                          className={`grid size-12 place-items-center rounded-full border transition peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#b59df5] ${
                            selectedProfile === profile.image
                              ? 'border-[#9b7af0] bg-[#7952df]/20 ring-2 ring-[#9b7af0]/40'
                              : 'border-white/10 bg-[#100e14] group-hover:border-white/30'
                          }`}
                        >
                          <img src={profile.image} alt="" className="size-9 object-contain transition-transform group-hover:scale-105" />
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              </div>

              <label htmlFor="student-name" className="mb-2 block text-sm font-medium text-[#d3cfda]">El teu nom</label>
              <input
                id="student-name"
                required
                autoFocus
                autoComplete="given-name"
                className="h-12 w-full rounded-xl border border-white/15 bg-[#100e14] px-4 text-sm text-white outline-none transition placeholder:text-[#77717f] focus:border-[#9b7af0] focus:ring-4 focus:ring-[#7952df]/20"
                placeholder="Escriu el teu nom"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />

              <button
                type="submit"
                disabled={!name.trim() || !selectedProfile}
                className="mt-5 flex h-12 w-full items-center justify-center rounded-xl bg-[#7952df] px-5 text-sm font-semibold text-white transition hover:bg-[#8967e7] disabled:cursor-not-allowed disabled:bg-[#413552] disabled:text-[#aaa3b5] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b59df5]"
              >
                Entrar a classe
              </button>
            </form>
          </>
        )}
      </section>
    </div>
  )
}