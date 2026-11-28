interface PetCharacterProps {
  talking: boolean
  small?: boolean
}

// Dibujo provisional de la mascota. Para cambiarla basta con sustituir este componente.
export default function PetCharacter({ talking, small = false }: PetCharacterProps) {
  return (
    <svg viewBox="0 0 64 72" className={`${small ? 'h-11' : 'h-20'} w-auto animate-pet-float`} aria-hidden="true">
      <line x1="32" y1="6" x2="32" y2="16" stroke="#8c8f96" strokeWidth="2" />
      <circle cx="32" cy="6" r="4" fill={talking ? '#5fb865' : '#8c8f96'} />
      <rect x="8" y="16" width="48" height="40" rx="16" fill="#3574f0" />
      <rect x="14" y="23" width="36" height="22" rx="10" fill="#1e1f22" />
      <circle cx="25" cy="33" r="3.5" fill="#dfe1e5" />
      <circle cx="39" cy="33" r="3.5" fill="#dfe1e5" />
      {talking ? (
        <ellipse cx="32" cy="40.5" rx="3" ry="2" fill="#dfe1e5" />
      ) : (
        <path d="M28 40 q4 3 8 0" stroke="#dfe1e5" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      )}
      <rect x="18" y="58" width="10" height="8" rx="4" fill="#3574f0" />
      <rect x="36" y="58" width="10" height="8" rx="4" fill="#3574f0" />
    </svg>
  )
}
