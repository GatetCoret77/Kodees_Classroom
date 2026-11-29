interface AvatarProps {
  src: string
  overlaySrc?: string
  alt: string
  className: string
}

export default function Avatar({ src, overlaySrc, alt, className }: AvatarProps) {
  return (
    <span className={`relative inline-grid shrink-0 place-items-center overflow-hidden rounded-xl border border-ide-border bg-ide-bg ${className}`}>
      <img src={src} alt={alt} className={`size-full ${overlaySrc ? 'object-contain' : 'object-cover'}`} />
      {overlaySrc && <img src={overlaySrc} alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full object-contain" />}
    </span>
  )
}