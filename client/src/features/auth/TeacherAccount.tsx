import { useAuth0 } from '@auth0/auth0-react'
import { useEffect, useRef, useState } from 'react'
import kodeeStudentImage from '../../../../assets/images/KodeeStudent.png'
import Avatar from '../../components/ui/Avatar'
import AvatarCustomizationMenu from '../../components/ui/AvatarCustomizationMenu'
import type { StudentAvatar } from '../../types'
import {
  AVATAR_COLORS,
  AVATAR_EXPRESSIONS,
  createStudentAvatar,
  DEMO_TEACHER_AVATAR_SUBJECT,
  DEFAULT_STUDENT_AVATAR,
  getSavedTeacherAvatar,
  getStudentAvatarLayers,
  getStudentAvatarSelection,
  saveTeacherAvatar,
} from '../../lib/studentProfiles'
import { auth0Config } from './authConfig'

/** Profesor con sesión iniciada y botón para cerrarla (no se muestra en modo demo). */
export default function TeacherAccount() {
  return auth0Config ? <Auth0Account /> : <TeacherProfileAccount subject={DEMO_TEACHER_AVATAR_SUBJECT} displayName="Modo demo" picture={kodeeStudentImage} />
}

function Auth0Account() {
  const { isAuthenticated, user, logout } = useAuth0()
  if (!isAuthenticated) return null

  return (
    <TeacherProfileAccount
      key={user?.sub}
      subject={user?.sub ?? ''}
      displayName={user?.name ?? user?.email ?? 'Profesor'}
      picture={user?.picture ?? kodeeStudentImage}
      onLogout={() => void logout({ logoutParams: { returnTo: window.location.origin } })}
    />
  )
}

interface TeacherProfileAccountProps {
  subject: string
  displayName: string
  picture: string
  onLogout?: () => void
}

function TeacherProfileAccount({ subject, displayName, picture, onLogout }: TeacherProfileAccountProps) {
  const [avatar, setAvatar] = useState<StudentAvatar | null>(() => getSavedTeacherAvatar(subject))
  const [menuOpen, setMenuOpen] = useState(false)
  const [pickerOpen, setPickerOpen] = useState(false)
  const accountRef = useRef<HTMLDivElement>(null)
  const avatarSelection = getStudentAvatarSelection(avatar ?? DEFAULT_STUDENT_AVATAR)

  useEffect(() => {
    if (!menuOpen) return
    const closeMenu = () => {
      setMenuOpen(false)
      setPickerOpen(false)
    }
    const closeOnPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && accountRef.current && !accountRef.current.contains(event.target)) {
        closeMenu()
      }
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeMenu()
    }
    document.addEventListener('pointerdown', closeOnPointerDown)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnPointerDown)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [menuOpen])

  const updateAvatar = (color: typeof avatarSelection.color, expression: typeof avatarSelection.expression) => {
    const nextAvatar = createStudentAvatar(color, expression)
    setAvatar(nextAvatar)
    saveTeacherAvatar(subject, nextAvatar)
  }
  const currentAvatar = avatar ? getStudentAvatarLayers(avatar) : { src: picture }

  return (
    <div ref={accountRef} className="relative">
      <button
        type="button"
        aria-label={`Abrir opciones de ${displayName}`}
        aria-expanded={menuOpen}
        aria-controls="teacher-account-menu"
        onClick={() => {
          if (menuOpen) setPickerOpen(false)
          setMenuOpen(!menuOpen)
        }}
        className="flex max-w-64 items-center gap-2 rounded-xl border border-ide-border bg-ide-bg/60 px-3 py-2 text-left transition hover:border-ide-accent/60 hover:bg-ide-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ide-accent"
      >
        <Avatar {...currentAvatar} alt="" className="size-9" />
        <span className="min-w-0 flex-1 truncate text-sm font-semibold text-ide-text">{displayName}</span>
        <svg aria-hidden="true" viewBox="0 0 20 20" className={`size-4 shrink-0 text-ide-muted transition ${menuOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="m5 7.5 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {menuOpen && (
        <div id="teacher-account-menu" className="absolute right-0 top-full z-40 mt-2 w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-ide-border bg-ide-panel p-3 shadow-xl">
          <div className="flex items-center gap-3 border-b border-ide-border px-2 pb-3">
            <Avatar {...currentAvatar} alt="" className="size-11" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ide-text">{displayName}</p>
              <p className="text-xs text-ide-muted">{onLogout ? 'Cuenta del profesor' : 'Modo demo'}</p>
            </div>
          </div>
          <button
            type="button"
            aria-expanded={pickerOpen}
            aria-controls="teacher-profile-customization"
            onClick={() => setPickerOpen((open) => !open)}
            className="mt-2 w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-ide-accent transition hover:bg-ide-hover hover:text-ide-text focus-visible:outline-2 focus-visible:outline-ide-accent"
          >
            {pickerOpen ? 'Ocultar personalización' : 'Personalizar foto'}
          </button>
          {pickerOpen && (
            <div id="teacher-profile-customization" className="mt-2 rounded-xl border border-ide-border bg-ide-bg/70 p-3">
              <AvatarCustomizationMenu
                colors={AVATAR_COLORS}
                expressions={AVATAR_EXPRESSIONS}
                selectedColor={avatarSelection.color}
                selectedExpression={avatarSelection.expression}
                onColorChange={(color) => updateAvatar(color, avatarSelection.expression)}
                onExpressionChange={(expression) => updateAvatar(avatarSelection.color, expression)}
              />
            </div>
          )}
          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="mt-2 w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-ide-muted transition hover:bg-ide-hover hover:text-ide-error focus-visible:outline-2 focus-visible:outline-ide-accent"
            >
              Cerrar sesión
            </button>
          )}
        </div>
      )}
    </div>
  )
}
