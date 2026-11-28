import { useEffect, useState } from 'react'

const MS_PER_CHARACTER = 22

/** Devuelve el texto escribiéndose letra a letra, como si la mascota hablara. */
export function useTypewriter(text: string): string {
  const [visibleLength, setVisibleLength] = useState(0)

  useEffect(() => {
    setVisibleLength(0)
    const timer = setInterval(() => {
      setVisibleLength((length) => {
        if (length >= text.length) clearInterval(timer)
        return Math.min(length + 1, text.length)
      })
    }, MS_PER_CHARACTER)
    return () => clearInterval(timer)
  }, [text])

  return text.slice(0, visibleLength)
}
