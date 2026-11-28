import kodeeHintImage from '../../../../../assets/images/KodeeHint.png'

interface PetCharacterProps {
  talking: boolean
  small?: boolean
}

export default function PetCharacter({ talking, small = false }: PetCharacterProps) {
  return (
    <img
      src={kodeeHintImage}
      alt=""
      aria-hidden="true"
      className={`${small ? 'h-12 w-12' : 'h-36 w-36'} object-contain transition-transform ${
        talking ? 'scale-105' : 'scale-100'
      } animate-pet-float`}
    />
  )
}
