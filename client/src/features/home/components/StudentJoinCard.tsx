import { ArrowLeft } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { checkRoomExists } from '../checkRoomExists'
import kodeeImage from '../../../../../assets/images/KodeeClassroom.png'
import Avatar from '../../../components/ui/Avatar'
import AvatarCustomizationMenu from '../../../components/ui/AvatarCustomizationMenu'
import type { StudentAvatar } from '../../../types'
import {
  AVATAR_COLORS,
  AVATAR_EXPRESSIONS,
  createStudentAvatar,
  DEFAULT_STUDENT_AVATAR,
  getStudentAvatarLayers,
  getStudentAvatarSelection,
} from '../../../lib/studentProfiles'

interface StudentJoinCardProps {
  onJoin: (room: string, name: string, avatar: StudentAvatar) => void
}

export default function StudentJoinCard({ onJoin }: StudentJoinCardProps) {
  const [step, setStep] = useState<'code' | 'profile'>('code')
  const [room, setRoom] = useState('')
  const [name, setName] = useState('')
  const [selectedProfile, setSelectedProfile] = useState<StudentAvatar>(DEFAULT_STUDENT_AVATAR)
  const [isAvatarPickerOpen, setIsAvatarPickerOpen] = useState(false)
  const avatarSelection = getStudentAvatarSelection(selectedProfile)
  const [codeError, setCodeError] = useState<string | null>(null)
  const [checkingCode, setCheckingCode] = useState(false)

  const handleCodeSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const code = room.trim().toUpperCase()
    if (!code || checkingCode) return
    setCheckingCode(true)
    setCodeError(null)
    try {
      if (await checkRoomExists(code)) {
        setRoom(code)
        setStep('profile')
      } else {
        setCodeError(`No existe ninguna clase con el código ${code}. Revisa el código que te ha dado el profesor.`)
      }
    } catch (error) {
      setCodeError((error as Error).message)
    } finally {
      setCheckingCode(false)
    }
  }

  const handleProfileSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (room && name.trim()) onJoin(room, name.trim(), selectedProfile)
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
      <section aria-labelledby="join-room-title" className="w-full max-w-[520px] rounded-3xl border border-ide-border/80 bg-ide-panel p-6 shadow-[0_12px_30px_rgba(0,0,0,0.22)] sm:p-10">
        {step === 'code' ? (
          <>
            <h1 id="join-room-title" className="text-3xl font-semibold tracking-tight sm:text-4xl">Código de clase</h1>
            <form onSubmit={(event) => void handleCodeSubmit(event)} className="mt-8">
              <label htmlFor="room-code" className="sr-only">Código de clase</label>
              <input
                id="room-code"
                required
                autoFocus
                autoComplete="off"
                className="h-[62px] w-full rounded-2xl border border-ide-border bg-ide-bg px-5 text-center font-mono text-xl font-semibold uppercase tracking-[0.24em] text-ide-text outline-none transition placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:tracking-normal placeholder:text-ide-muted focus:border-ide-accent focus:ring-4 focus:ring-ide-accent/20"
                placeholder="Introduce el código"
                value={room}
                aria-invalid={codeError !== null}
                aria-describedby={codeError ? 'room-code-error' : undefined}
                onChange={(event) => {
                  setRoom(event.target.value.toUpperCase())
                  setCodeError(null)
                }}
              />
              {codeError && (
                <p id="room-code-error" role="alert" className="mt-3 text-center text-sm text-ide-error">
                  {codeError}
                </p>
              )}
              <button
                type="submit"
                disabled={!room.trim() || checkingCode}
                className="mt-4 flex h-12 w-full items-center justify-center rounded-xl bg-ide-accent px-5 text-sm font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:bg-ide-hover disabled:text-ide-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ide-accent"
              >
                {checkingCode ? 'Comprobando…' : 'Continuar'}
              </button>
            </form>
          </>
        ) : (
          <>
            <div className="mb-6 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep('code')}
                className="flex items-center gap-1 rounded-sm text-sm font-medium text-ide-muted transition hover:text-ide-text focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ide-accent"
              >
                <ArrowLeft aria-hidden="true" className="size-4" />
                Volver
              </button>
              <span className="text-sm text-ide-muted">
                Clase <span className="font-mono font-semibold tracking-wider text-ide-text">{room}</span>
              </span>
            </div>
            <h1 id="join-room-title" className="sr-only">Tu perfil</h1>
            <form onSubmit={handleProfileSubmit}>
              <div className="relative mb-6 flex flex-col items-center">
                <Avatar {...getStudentAvatarLayers(selectedProfile)} alt="" className="size-20" />
                <button
                  type="button"
                  aria-expanded={isAvatarPickerOpen}
                  aria-controls="student-profile-customization"
                  onClick={() => setIsAvatarPickerOpen((open) => !open)}
                  className="mt-2 rounded-sm text-sm font-medium text-ide-accent transition hover:text-ide-text focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ide-accent"
                >
                  {isAvatarPickerOpen ? 'Ocultar personalización' : 'Personalizar foto'}
                </button>
                {isAvatarPickerOpen && (
                  <div id="student-profile-customization" className="mt-4 w-full rounded-2xl border border-ide-border bg-ide-bg/70 p-4">
                    <AvatarCustomizationMenu
                      colors={AVATAR_COLORS}
                      expressions={AVATAR_EXPRESSIONS}
                      selectedColor={avatarSelection.color}
                      selectedExpression={avatarSelection.expression}
                      onColorChange={(color) => setSelectedProfile(createStudentAvatar(color, avatarSelection.expression))}
                      onExpressionChange={(expression) => setSelectedProfile(createStudentAvatar(avatarSelection.color, expression))}
                    />
                  </div>
                )}
              </div>

              <label htmlFor="student-name" className="mb-2 block text-sm font-medium text-ide-text">Tu nombre</label>
              <input
                id="student-name"
                required
                autoFocus
                autoComplete="given-name"
                className="h-12 w-full rounded-xl border border-ide-border bg-ide-bg px-4 text-sm text-ide-text outline-none transition placeholder:text-ide-muted focus:border-ide-accent focus:ring-4 focus:ring-ide-accent/20"
                placeholder="Escribe tu nombre"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />

              <button
                type="submit"
                disabled={!name.trim()}
                className="mt-5 flex h-12 w-full items-center justify-center rounded-xl bg-ide-accent px-5 text-sm font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:bg-ide-hover disabled:text-ide-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ide-accent"
              >
                Entrar a clase
              </button>
            </form>
          </>
        )}
      </section>
    </div>
  )
}