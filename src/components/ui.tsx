import type { ReactNode } from 'react'

export function Ring({ pct, size = 64, stroke = 8, children }: { pct: number; size?: number; stroke?: number; children?: ReactNode }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <div className="relative grid place-items-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#FBDCE8" strokeWidth={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke="url(#ringGrad)" strokeWidth={stroke} fill="none" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(100, pct) / 100)} style={{ transition: 'stroke-dashoffset 1s cubic-bezier(.22,.9,.3,1)' }} />
        <defs>
          <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F7A8C4" /><stop offset="1" stopColor="#EC78A5" /></linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  )
}

export function Bar({ pct, label }: { pct: number; label?: string }) {
  return (
    <div className="bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <i style={{ width: `${Math.max(pct ? 3 : 0, pct)}%` }} />
    </div>
  )
}

type GlyphName = 'home' | 'book' | 'trophy' | 'paw' | 'star' | 'heart' | 'flame' | 'crown' | 'moon' | 'medal' | 'back' | 'next' | 'prev' | 'clock' | 'check' | 'x' | 'shuffle' | 'redo' | 'sparkle' | 'user' | 'cloud' | 'eye' | 'eyeOff' | 'lock' | 'mail' | 'logout'

/** Minimal stroked icons (no emoji). */
export function Glyph({ name, size = 20, className = '' }: { name: GlyphName; size?: number; className?: string }) {
  const p: Record<GlyphName, ReactNode> = {
    home: <path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-5h-6v5H5a1 1 0 0 1-1-1z" />,
    book: <path d="M5 4h9a4 4 0 0 1 4 4v12H9a4 4 0 0 1-4-4zM5 16a3 3 0 0 1 3-3h10" />,
    trophy: <path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8M9 17h6" />,
    paw: <><circle cx="7" cy="9" r="2" /><circle cx="17" cy="9" r="2" /><circle cx="10" cy="5.5" r="2" /><circle cx="14" cy="5.5" r="2" /><path d="M12 12c-3 0-6 3.5-6 6 0 1.5 1.5 2 3 1.5s2-.7 3-.7 1.5.2 3 .7 3 0 3-1.5c0-2.5-3-6-6-6z" /></>,
    star: <path d="m12 4 2.4 5 5.4.8-3.9 3.8.9 5.4L12 16.5 7.2 19l.9-5.4L4.2 9.8 9.6 9z" />,
    heart: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />,
    flame: <path d="M12 21c-4 0-6-2.7-6-6 0-4 4-6 4-10 3 2 8 5 8 10 0 3.3-2 6-6 6zm0 0c-1.7 0-3-1.2-3-3 0-2 2-3 2-5 1.5 1 4 2.5 4 5 0 1.8-1.3 3-3 3z" />,
    crown: <path d="M4 8l4 4 4-7 4 7 4-4-2 11H6z" />,
    moon: <path d="M19 14.5A7.5 7.5 0 0 1 9.5 5 7.5 7.5 0 1 0 19 14.5z" />,
    medal: <><circle cx="12" cy="15" r="5" /><path d="M8 4l2.5 6.5M16 4l-2.5 6.5M8 4h8" /></>,
    back: <path d="M15 5l-7 7 7 7" />,
    prev: <path d="M14.5 6l-6 6 6 6" />,
    next: <path d="M9.5 6l6 6-6 6" />,
    clock: <><circle cx="12" cy="12" r="8" /><path d="M12 8v4l3 2" /></>,
    check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
    x: <path d="M6 6l12 12M18 6 6 18" />,
    shuffle: <path d="M4 7h3c5 0 5 10 10 10h3M4 17h3c2 0 3-1.5 4-3.5M17 7h3m-3 0c-2 0-3 1.5-4 3.5M18 4l2 3-2 3M18 14l2 3-2 3" />,
    redo: <path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v4h4" />,
    user: <><circle cx="12" cy="8.5" r="3.5" /><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" /></>,
    cloud: <path d="M7 18a4 4 0 0 1-.6-7.95A5.5 5.5 0 0 1 17 8.5a4.5 4.5 0 0 1 .5 9.5z" />,
    eye: <><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="3" /></>,
    eyeOff: <><path d="M10.6 6.1A9.6 9.6 0 0 1 12 6c6 0 9.5 6 9.5 6a16 16 0 0 1-2.4 3.1M6.6 7.6C4 9.2 2.5 12 2.5 12S6 18 12 18c1.7 0 3.2-.5 4.4-1.2" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2M4 4l16 16" /></>,
    lock: <><rect x="5" y="10.5" width="14" height="9.5" rx="2.5" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /></>,
    mail: <><rect x="3.5" y="5.5" width="17" height="13" rx="2.5" /><path d="M4 7l8 6 8-6" /></>,
    logout: <path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 16l-4-4 4-4M6 12h10" />,
    sparkle: <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" />,
  }
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {p[name]}
    </svg>
  )
}

export type { GlyphName }
