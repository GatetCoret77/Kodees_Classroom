import kodeeStudentImage from '../../../assets/images/KodeeStudent.png'
import type { AvatarColor, AvatarExpression, StudentAvatar } from '../types'

const profileAssets = import.meta.glob<string>(
  '../../../assets/images/62 sin título_*.png',
  { eager: true, query: '?url', import: 'default' },
)

const assetsByTimestamp = new Map(
  Object.entries(profileAssets).map(([path, image]) => [path.match(/\d{14}(?=\.png$)/)?.[0], image]),
)

function getProfileAsset(timestamp: string): string {
  const image = assetsByTimestamp.get(timestamp)
  if (!image) throw new Error(`Falta el recurso de avatar ${timestamp}`)
  return image
}

export const AVATAR_COLORS: { id: AvatarColor; label: string; image: string }[] = [
  { id: 'pink', label: 'Rosa', image: getProfileAsset('20261129014504') },
  { id: 'blue', label: 'Azul', image: getProfileAsset('20261129014506') },
  { id: 'green', label: 'Verde', image: getProfileAsset('20261129014509') },
  { id: 'yellow', label: 'Amarillo', image: getProfileAsset('20261129014524') },
  { id: 'purple', label: 'Violeta', image: getProfileAsset('20261129014527') },
]

export const AVATAR_EXPRESSIONS: { id: AvatarExpression; label: string; image: string }[] = [
  { id: 'playful', label: 'Travieso', image: getProfileAsset('20261129014449') },
  { id: 'bright', label: 'Contento', image: getProfileAsset('20261129014453') },
  { id: 'calm', label: 'Tranquilo', image: getProfileAsset('20261129014455') },
  { id: 'curious', label: 'Curioso', image: getProfileAsset('20261129014459') },
  { id: 'happy', label: 'Alegre', image: getProfileAsset('20261129014500') },
]

export const DEFAULT_STUDENT_AVATAR: StudentAvatar = 'kodee_pink_happy'
export const DEMO_TEACHER_AVATAR_SUBJECT = 'demo'
const LEGACY_AVATARS = new Set(['aina', 'alba', 'biel', 'jordi', 'laia', 'nuria', 'pau'])
const TEACHER_AVATAR_KEY_PREFIX = 'kodee.teacher.avatar.'

export interface AvatarLayers {
  src: string
  overlaySrc?: string
}

export function createStudentAvatar(color: AvatarColor, expression: AvatarExpression): StudentAvatar {
  return `kodee_${color}_${expression}`
}

export function getStudentAvatarSelection(avatar: StudentAvatar | null | undefined): {
  color: AvatarColor
  expression: AvatarExpression
} {
  const [, colorId, expressionId] = avatar?.match(/^kodee_([^_]+)_([^_]+)$/) ?? []
  const color = AVATAR_COLORS.find((option) => option.id === colorId)?.id ?? 'pink'
  const expression = AVATAR_EXPRESSIONS.find((option) => option.id === expressionId)?.id ?? 'happy'
  return { color, expression }
}

export function getStudentAvatarLayers(avatar: StudentAvatar | null | undefined): AvatarLayers {
  if (!avatar?.startsWith('kodee_')) return { src: kodeeStudentImage }

  const selection = getStudentAvatarSelection(avatar)
  const color = AVATAR_COLORS.find((option) => option.id === selection.color)
  const expression = AVATAR_EXPRESSIONS.find((option) => option.id === selection.expression)
  return { src: color?.image ?? kodeeStudentImage, overlaySrc: expression?.image }
}

export function parseStudentAvatar(value: string | null): StudentAvatar | null {
  if (!value) return null
  if (LEGACY_AVATARS.has(value)) return value as StudentAvatar

  const match = value.match(/^kodee_([^_]+)_([^_]+)$/)
  const color = AVATAR_COLORS.find((option) => option.id === match?.[1])
  const expression = AVATAR_EXPRESSIONS.find((option) => option.id === match?.[2])
  return color && expression ? createStudentAvatar(color.id, expression.id) : null
}

export function getSavedTeacherAvatar(subject: string | undefined): StudentAvatar | null {
  if (!subject) return null
  try {
    return parseStudentAvatar(localStorage.getItem(`${TEACHER_AVATAR_KEY_PREFIX}${subject}`))
  } catch {
    return null
  }
}

export function saveTeacherAvatar(subject: string | undefined, avatar: StudentAvatar | null): void {
  if (!subject) return
  try {
    const key = `${TEACHER_AVATAR_KEY_PREFIX}${subject}`
    if (avatar) localStorage.setItem(key, avatar)
    else localStorage.removeItem(key)
  } catch {
    // La elección sigue aplicada durante esta sesión aunque el navegador bloquee el almacenamiento.
  }
}