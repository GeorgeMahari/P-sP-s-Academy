import { useEffect, useId, useRef, useState } from 'react'

export type CatMood = 'idle' | 'happy' | 'confused' | 'sleep' | 'study'
type Action = 'none' | 'paw' | 'roll' | 'jump' | 'stretch'

interface Props {
  mood?: CatMood
  hat?: boolean
  /** shows the ball of yarn and runs the occasional play actions */
  playful?: boolean
  /** speech bubble text (overrides the click „Miau!”) */
  say?: string | null
  className?: string
  /** play the Gloop-style drop-in on mount */
  dropIn?: boolean
  label?: string
}

const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const MEOWS = ['Miau!', 'Miaau~', 'Mrr-miau!', 'Miau ♡', 'Purr…']

export default function Cat({ mood = 'idle', hat = false, playful = false, say = null, className = '', dropIn = false, label = 'PâsPâs, pisica mascotă' }: Props) {
  const uid = useId().replace(/:/g, '')
  const svgRef = useRef<SVGSVGElement>(null)
  const [look, setLook] = useState({ x: 0, y: 0 })
  const [action, setAction] = useState<Action>('none')
  const [meow, setMeow] = useState<string | null>(null)
  const [ballSpin, setBallSpin] = useState(0)

  // Eyes gently follow the pointer (clamped so they never look unreal)
  useEffect(() => {
    if (mood === 'sleep' || mood === 'happy') { setLook({ x: 0, y: 0 }); return }
    let raf = 0
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const svg = svgRef.current
        if (!svg) return
        const r = svg.getBoundingClientRect()
        const cx = r.left + r.width * 0.47, cy = r.top + r.height * 0.44
        const dx = e.clientX - cx, dy = e.clientY - cy
        const d = Math.hypot(dx, dy) || 1
        const k = Math.min(1, d / 260)
        setLook({ x: (dx / d) * 4.2 * k, y: (dy / d) * 3.2 * k })
      })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => { window.removeEventListener('pointermove', onMove); cancelAnimationFrame(raf) }
  }, [mood])

  // Occasional slow, sweet play actions
  useEffect(() => {
    if (!playful || mood !== 'idle' || reduced()) return
    let t: number
    const loop = () => {
      t = window.setTimeout(() => {
        const r = Math.random()
        const next: Action = r < 0.55 ? 'paw' : r < 0.8 ? 'roll' : 'stretch'
        setAction(a => (a === 'none' ? next : a))
        if (next === 'paw') setBallSpin(s => s + 1)
        window.setTimeout(() => setAction(a => (a === next ? 'none' : a)), next === 'roll' ? 2800 : next === 'paw' ? 2600 : 2400)
        loop()
      }, 5500 + Math.random() * 5000)
    }
    loop()
    return () => clearTimeout(t)
  }, [playful, mood])

  useEffect(() => {
    if (!meow) return
    const t = setTimeout(() => setMeow(null), 1700)
    return () => clearTimeout(t)
  }, [meow])

  const onClick = () => {
    setMeow(MEOWS[Math.floor(Math.random() * MEOWS.length)])
    if (!reduced()) {
      setAction('jump')
      window.setTimeout(() => setAction(a => (a === 'jump' ? 'none' : a)), 1150)
    }
  }

  const bubble = say ?? meow
  const fur = `fur${uid}`, furSoft = `furs${uid}`, ear = `ear${uid}`, yarn = `yarn${uid}`, belly = `belly${uid}`

  const eyesOpen = mood === 'idle' || mood === 'study' || mood === 'confused'

  return (
    <div className={`cat-wrap ${dropIn ? 'cat-drop' : ''} ${className}`}>
      {bubble && (
        <div className="cat-bubble" role="status" aria-live="polite" key={bubble}>
          {bubble}
        </div>
      )}
      <svg
        ref={svgRef}
        viewBox="0 0 330 270"
        className={`cat mood-${mood} act-${action}`}
        role="button"
        tabIndex={0}
        aria-label={`${label} — apasă ca să miaune`}
        onClick={onClick}
        onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onClick())}
      >
        <defs>
          <radialGradient id={fur} cx="42%" cy="35%" r="72%">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset=".62" stopColor="#FFF9FB" />
            <stop offset="1" stopColor="#F1E2E9" />
          </radialGradient>
          <radialGradient id={furSoft} cx="45%" cy="30%" r="80%">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="1" stopColor="#F4E8EE" />
          </radialGradient>
          <radialGradient id={belly} cx="50%" cy="35%" r="65%">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="1" stopColor="#FFF4F8" />
          </radialGradient>
          <linearGradient id={ear} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#F7A8C4" />
            <stop offset="1" stopColor="#FFD3E2" />
          </linearGradient>
          <radialGradient id={yarn} cx="38%" cy="32%" r="70%">
            <stop offset="0" stopColor="#FFC4D9" />
            <stop offset="1" stopColor="#EC78A5" />
          </radialGradient>
        </defs>

        {/* contact shadow */}
        <ellipse className="cat-shadow" cx="152" cy="252" rx="100" ry="9" fill="#C77C9C" opacity=".16" />

        {playful && (
          <g className="yarn" style={{ ['--spin' as string]: `${ballSpin * 140}deg` }}>
            <path className="yarn-thread" d="M262 246 Q240 258 222 252 Q206 247 196 252" fill="none" stroke="#EC78A5" strokeWidth="2.4" strokeLinecap="round" />
            <g className="yarn-ball">
              <circle cx="282" cy="232" r="22" fill={`url(#${yarn})`} />
              <g fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="2" strokeLinecap="round">
                <path d="M264 222 Q282 236 300 226" />
                <path d="M262 234 Q284 246 302 236" />
                <path d="M270 213 Q276 232 272 252" />
                <path d="M286 211 Q296 230 292 253" />
              </g>
            </g>
          </g>
        )}

        <g className="cat-root">
          <g className="cat-breathe">
            {/* tail (behind body) */}
            <g className="cat-tail">
              <path d="M92 236 C46 240 26 206 40 180 C48 165 64 168 62 182" fill="none" stroke="#EADAE2" strokeWidth="25" strokeLinecap="round" />
              <path d="M92 236 C46 240 26 206 40 180 C48 165 64 168 62 182" fill="none" stroke={`url(#${furSoft})`} strokeWidth="21" strokeLinecap="round" />
            </g>

            {/* body + fluff */}
            <g className="cat-body">
              {[[66, 200, 20], [234, 200, 20], [74, 230, 18], [226, 230, 18], [100, 140, 18], [200, 140, 18]].map(([x, y, r]) => (
                <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={`url(#${fur})`} />
              ))}
              <ellipse cx="150" cy="190" rx="92" ry="62" fill={`url(#${fur})`} stroke="#EED8E2" strokeWidth="1.5" />
              <ellipse cx="150" cy="204" rx="52" ry="40" fill={`url(#${belly})`} />
              <path d="M138 182 q4 4 8 0 M154 186 q4 4 8 0 M146 198 q4 4 8 0" stroke="#EEDDE5" strokeWidth="1.6" fill="none" strokeLinecap="round" />
            </g>

            {/* paws */}
            <g className="paw-l">
              <ellipse cx="120" cy="244" rx="22" ry="12.5" fill={`url(#${furSoft})`} stroke="#EFDFE7" strokeWidth="1.2" />
              <path d="M113 248 v-5 M121 249 v-6 M129 248 v-5" stroke="#E4CCD8" strokeWidth="1.6" strokeLinecap="round" />
            </g>
            <g className="paw-r">
              <rect x="168" y="206" width="26" height="36" rx="13" fill={`url(#${furSoft})`} />
              <ellipse cx="181" cy="244" rx="22" ry="12.5" fill={`url(#${furSoft})`} stroke="#EFDFE7" strokeWidth="1.2" />
              <path d="M174 248 v-5 M182 249 v-6 M190 248 v-5" stroke="#E4CCD8" strokeWidth="1.6" strokeLinecap="round" />
            </g>

            {mood === 'study' && (
              <g className="cat-book">
                <path d="M104 232 L150 222 L196 232 L196 256 L150 248 L104 256 Z" fill="#F7A8C4" />
                <path d="M108 230 L150 220 L192 230 L192 250 L150 242 L108 250 Z" fill="#fff" />
                <path d="M150 220 V242" stroke="#EC78A5" strokeWidth="2" />
                <path d="M118 232 h22 M118 238 h18 M160 232 h22 M160 238 h18" stroke="#F3C4D6" strokeWidth="1.6" strokeLinecap="round" />
              </g>
            )}

            {/* head */}
            <g className="cat-head">
              <g className="ear-l">
                <path d="M90 94 Q76 40 96 28 Q114 34 136 68 Z" fill={`url(#${fur})`} stroke="#EFE0E7" strokeWidth="1.5" strokeLinejoin="round" />
                <path d="M98 82 Q90 50 100 42 Q112 48 124 68 Z" fill={`url(#${ear})`} />
              </g>
              <g className="ear-r">
                <path d="M212 94 Q226 40 206 28 Q188 34 166 68 Z" fill={`url(#${fur})`} stroke="#EFE0E7" strokeWidth="1.5" strokeLinejoin="round" />
                <path d="M204 82 Q212 50 202 42 Q190 48 178 68 Z" fill={`url(#${ear})`} />
              </g>
              {[[80, 132, 15], [222, 132, 15], [139, 64, 10], [152, 60, 11], [165, 65, 10]].map(([x, y, r]) => (
                <circle key={`h${x}`} cx={x} cy={y} r={r} fill={`url(#${fur})`} />
              ))}
              <ellipse cx="151" cy="120" rx="76" ry="60" fill={`url(#${fur})`} stroke="#EED8E2" strokeWidth="1.5" />

              {/* face */}
              <g className="cat-face">
                <ellipse cx="104" cy="144" rx="14" ry="8.5" fill="#F7A8C4" opacity=".72" />
                <ellipse cx="198" cy="144" rx="14" ry="8.5" fill="#F7A8C4" opacity=".72" />

                {eyesOpen ? (
                  <g style={{ transform: `translate(${look.x}px, ${look.y}px)`, transition: 'transform .45s cubic-bezier(.25,.8,.3,1)' }}>
                    <g className="cat-blink">
                      <ellipse cx="124" cy="122" rx="12.5" ry="14.5" fill="#241A22" />
                      <ellipse cx="178" cy="122" rx="12.5" ry="14.5" fill="#241A22" />
                      <circle cx="119.5" cy="116.5" r="3.4" fill="#fff" opacity=".75" />
                      <circle cx="173.5" cy="116.5" r="3.4" fill="#fff" opacity=".75" />
                    </g>
                  </g>
                ) : mood === 'happy' ? (
                  <g fill="none" stroke="#241A22" strokeWidth="4" strokeLinecap="round">
                    <path d="M112 126 Q124 110 136 126" />
                    <path d="M166 126 Q178 110 190 126" />
                  </g>
                ) : (
                  <g fill="none" stroke="#241A22" strokeWidth="3.4" strokeLinecap="round">
                    <path d="M112 122 Q124 132 136 122" />
                    <path d="M166 122 Q178 132 190 122" />
                  </g>
                )}

                {mood === 'confused' && (
                  <g stroke="#593B4B" strokeWidth="3" strokeLinecap="round">
                    <path d="M112 100 L134 104" />
                    <path d="M168 104 L190 98" />
                  </g>
                )}

                <path d="M145 136 Q151 132 157 136 Q154 142 151 143 Q148 142 145 136 Z" fill="#EC78A5" />
                {mood === 'happy' ? (
                  <path d="M141 147 Q151 162 161 147 Z" fill="#EC78A5" stroke="#593B4B" strokeWidth="2" strokeLinejoin="round" />
                ) : mood === 'confused' ? (
                  <path d="M140 151 q5 -4 7 0 t7 0 t7 0" fill="none" stroke="#593B4B" strokeWidth="2.2" strokeLinecap="round" />
                ) : (
                  <path d="M141 146 Q146 152 151 146 Q156 152 161 146" fill="none" stroke="#593B4B" strokeWidth="2.2" strokeLinecap="round" />
                )}

                <g stroke="#DCC5D0" strokeWidth="1.6" strokeLinecap="round" className="whiskers">
                  <path d="M96 138 L64 132" /><path d="M96 145 L63 148" />
                  <path d="M206 138 L238 132" /><path d="M206 145 L239 148" />
                </g>
              </g>

              {mood === 'study' && (
                <g fill="none" stroke="#593B4B" strokeWidth="2.6">
                  <circle cx="124" cy="122" r="20" /><circle cx="178" cy="122" r="20" />
                  <path d="M144 120 Q151 114 158 120" />
                </g>
              )}

              {hat && (
                <g className="cat-hat" transform="rotate(-9 151 62)">
                  <path d="M104 74 Q151 86 198 74 L194 84 Q151 96 108 84 Z" fill="#2E2A4F" />
                  <path d="M112 74 Q108 44 124 36 Q151 26 178 36 Q194 44 190 74 Q151 84 112 74 Z" fill="#4B4E8F" />
                  <path d="M114 66 Q151 76 188 66 L189 74 Q151 84 113 74 Z" fill="#2E2A4F" />
                  <path d="M151 40 l4.2 8.6 9.4 1.4 -6.8 6.6 1.6 9.4 -8.4 -4.4 -8.4 4.4 1.6 -9.4 -6.8 -6.6 9.4 -1.4 Z" fill="#FFD36E" stroke="#F0B43C" strokeWidth="1" />
                </g>
              )}
            </g>
          </g>

          {/* mood decorations */}
          {mood === 'confused' && (
            <g className="cat-deco">
              <path className="sweat" d="M222 84 q8 12 0 18 q-8 -6 0 -18 Z" fill="#BFE3F7" stroke="#9FD0EC" strokeWidth="1" />
              <text x="236" y="70" className="cat-q">?</text>
            </g>
          )}
          {mood === 'happy' && (
            <g className="cat-deco sparkles" fill="#F7A8C4">
              <path d="M58 70 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4 Z" />
              <path d="M246 58 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 Z" fill="#EC78A5" />
              <path d="M262 120 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5 Z" />
              <circle cx="44" cy="130" r="4" fill="#FFD36E" />
            </g>
          )}
          {mood === 'sleep' && (
            <g className="cat-deco zzz" fill="#EC78A5">
              <text x="228" y="74" className="z z1">z</text>
              <text x="246" y="54" className="z z2">z</text>
              <text x="266" y="34" className="z z3">Z</text>
            </g>
          )}
        </g>
      </svg>
    </div>
  )
}
