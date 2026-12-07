import { useState } from 'react'

type LogoSize = 'sm' | 'md' | 'lg'

interface BrandLogoProps {
  size?: LogoSize
  className?: string
  showWordmark?: boolean
}

const sizeMap: Record<
  LogoSize,
  { box: string; img: string; word: string; sub: string }
> = {
  sm: {
    box: 'size-9',
    img: 'size-7',
    word: 'text-base',
    sub: 'text-[10px]',
  },
  md: {
    box: 'size-11',
    img: 'size-9',
    word: 'text-lg',
    sub: 'text-xs',
  },
  lg: {
    box: 'size-20',
    img: 'size-16',
    word: 'text-2xl',
    sub: 'text-sm',
  },
}

function FallbackEmblem({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="cottonix-logo-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#D4AF37" />
          <stop offset="55%" stopColor="#F3D06B" />
          <stop offset="100%" stopColor="#D4AF37" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="#141416" />
      <rect
        x="3"
        y="3"
        width="58"
        height="58"
        rx="12"
        fill="none"
        stroke="url(#cottonix-logo-grad)"
        strokeWidth="2"
      />
      <path
        d="M18 40c5-14 10-20 14-20s9 6 14 20"
        stroke="url(#cottonix-logo-grad)"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="32" cy="42" r="3.5" fill="#F3D06B" />
    </svg>
  )
}

export function BrandLogo({
  size = 'md',
  className = '',
  showWordmark = false,
}: BrandLogoProps) {
  const [failed, setFailed] = useState(false)
  const dims = sizeMap[size]

  return (
    <div className={`flex min-w-0 items-center gap-3 ${className}`}>
      <div
        className={`gold-frame relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-surface-elevated ${dims.box}`}
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-0.5 brand-bar" />
        {failed ? (
          <FallbackEmblem className={dims.img} />
        ) : (
          <img
            src="/logo.jpeg"
            alt="كوتونيكس"
            className={`object-contain ${dims.img}`}
            loading="eager"
            decoding="async"
            onError={() => setFailed(true)}
          />
        )}
      </div>

      {showWordmark ? (
        <div className="min-w-0">
          <p
            className={`truncate font-extrabold leading-tight text-obsidian ${dims.word}`}
          >
            <span className="text-brand">كوتونيكس</span>
            <span className="ms-1.5 font-[family-name:var(--font-latin)] text-ink-soft">
              | Cottonix
            </span>
          </p>
          <p
            className={`mt-0.5 truncate font-semibold tracking-wide text-muted ${dims.sub}`}
          >
            لوحة التحكم
          </p>
        </div>
      ) : null}
    </div>
  )
}
