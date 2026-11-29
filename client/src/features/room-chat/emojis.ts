const emojiImages = import.meta.glob<string>(
  '../../../../assets/images/*_kodee_*.png',
  { eager: true, query: '?url', import: 'default' },
)

const emojiLabels: Record<string, string> = {
  sitting: 'Sentado',
  standing: 'De pie',
  waving: 'Saludando',
  jumping: 'Saltando',
  loving: 'Cariñoso',
  in_love: 'Enamorado',
  celebrating: 'Celebrando',
  flying: 'Volando',
  swimming: 'Nadando',
  idea: 'Con una idea',
  shy: 'Tímido',
  sad: 'Triste',
  sleeping: 'Durmiendo',
  angry: 'Enfadado',
  coding: 'Programando',
  party: 'De fiesta',
}

export interface ChatEmoji {
  token: string
  label: string
  image: string
}

export const CHAT_EMOJIS: ChatEmoji[] = Object.entries(emojiImages)
  .sort(([first], [second]) => first.localeCompare(second))
  .map(([path, image]) => {
    const fileName = path.split('/').pop() ?? ''
    const id = fileName.slice(0, 2)
    const name = fileName.replace(/^\d+_kodee_/, '').replace(/\.png$/, '')

    return {
      token: `:kodee_${id}:`,
      label: emojiLabels[name] ?? 'Kodee',
      image,
    }
  })

const emojiByToken = new Map(CHAT_EMOJIS.map((emoji) => [emoji.token, emoji]))
const emojiTokenPattern = /:kodee_\d{2}:/g

export type ChatContentSegment =
  | { type: 'text'; value: string }
  | { type: 'emoji'; emoji: ChatEmoji }

export function parseChatContent(content: string): ChatContentSegment[] {
  const segments: ChatContentSegment[] = []
  let offset = 0

  for (const match of content.matchAll(emojiTokenPattern)) {
    const emoji = emojiByToken.get(match[0])
    if (!emoji) continue

    const start = match.index ?? 0
    if (start > offset) segments.push({ type: 'text', value: content.slice(offset, start) })
    segments.push({ type: 'emoji', emoji })
    offset = start + match[0].length
  }

  if (offset < content.length) segments.push({ type: 'text', value: content.slice(offset) })
  return segments
}