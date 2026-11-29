import { useAuth0 } from '@auth0/auth0-react'
import { useState } from 'react'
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
  const [pickerOpen, setPickerOpen] = useState(false)
  const avatarSelection = getStudentAvatarSelection(avatar ?? DEFAULT_STUDENT_AVATAR)

  const updateAvatar = (color: typeof avatarSelection.color, expression: typeof avatarSelection.expression) => {
    const nextAvatar = createStudentAvatar(color, expression)
    setAvatar(nextAvatar)
    saveTeacherAvatar(subject, nextAvatar)
  }
  const currentAvatar = avatar ? getStudentAvatarLayers(avatar) : { src: picture }

  return (
    <div className="relative flex items-center gap-2 rounded-xl border border-ide-border bg-ide-bg/60 px-3 py-2 text-xs text-ide-muted">
      <Avatar {...currentAvatar} alt="" className="size-9" />
      <span className="max-w-40 truncate">{onLogout ? 'Sesión iniciada como ' : ''}<strong className="font-semibold text-ide-text">{displayName}</strong></span>
      <button
        type="button"
        aria-expanded={pickerOpen}
        aria-controls="teacher-profile-customization"
        onClick={() => setPickerOpen((open) => !open)}
        className="shrink-0 font-semibold text-ide-accent transition hover:text-ide-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ide-accent"
      >
        Personalizar foto
      </button>
      <button
        type="button"
        onClick={onLogout}
        hidden={!onLogout}
        className="shrink-0 font-semibold text-ide-accent transition hover:text-ide-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ide-accent"
      >
        Cerrar sesión
      </button>
      {pickerOpen && (
        <div id="teacher-profile-customization" className="absolute right-0 top-full z-40 mt-2 w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-ide-border bg-ide-panel p-4 shadow-xl">
          <AvatarCustomizationMenu
            colors={AVATAR_COLORS}
            expressions={AVATAR_EXPRESSIONS}
            selectedColor={avatarSelection.color}
            selectedExpression={avatarSelection.expression}
            onColorChange={(color) => updateAvatar(color, avatarSelection.expression)}
            onExpressionChange={(expression) => updateAvatar(avatarSelection.color, expression)}
          />
          <div className="mt-4 flex items-center justify-between">
            {avatar ? (
              <button
                type="button"
                onClick={() => {
                  setAvatar(null)
                  saveTeacherAvatar(subject, null)
                }}
                className="text-xs font-medium text-ide-muted underline underline-offset-2 hover:text-ide-text"
              >
                Restaurar foto de Auth0
              </button>
            ) : <span />}
            <button type="button" onClick={() => setPickerOpen(false)} className="rounded-lg bg-ide-accent px-3 py-1.5 text-xs font-semibold text-white hover:brightness-110">
              Listo
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
