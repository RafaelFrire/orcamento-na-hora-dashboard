import { cn } from '@/lib/utils'

/** Marca da Buritifly: "B" dourado/laranja com folha verde. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 290 270" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="bf-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFB51B" />
          <stop offset="1" stopColor="#F9A512" />
        </linearGradient>
        <linearGradient id="bf-orange" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#F28A0B" />
          <stop offset="1" stopColor="#FFA21A" />
        </linearGradient>
        <linearGradient id="bf-green" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8FD62A" />
          <stop offset="1" stopColor="#4FA818" />
        </linearGradient>
      </defs>
      <path d="M0 0C62-4 128 14 142 74C86 76 24 62 0 0Z" fill="url(#bf-green)" />
      <path d="M154 18H232C270 18 290 48 272 76C262 92 244 96 222 98C178 100 158 64 154 18Z" fill="url(#bf-gold)" />
      <path d="M16 192C52 124 118 98 222 94C190 104 150 110 140 132C120 150 62 148 16 192Z" fill="url(#bf-gold)" />
      <path d="M0 265C28 215 66 200 130 188C190 178 232 168 250 128C290 160 282 214 242 244C222 258 196 262 168 262H40C20 262 8 262 0 265Z" fill="url(#bf-orange)" />
    </svg>
  )
}

export function Logo({ className, dark = true }: { className?: string; dark?: boolean }) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <LogoMark className="h-8 w-auto" />
      <span className={cn('text-xl leading-tight font-bold tracking-tight', dark ? 'text-[#F5F0E7]' : 'text-foreground')}>
        Buriti<span className="text-primary">fly</span>
      </span>
    </div>
  )
}
