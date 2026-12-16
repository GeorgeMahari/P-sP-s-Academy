import { memo, type CSSProperties } from 'react'

/**
 * Fire de blană albă care plutesc peste fundalul roz (strat decorativ, fixed, z-0, fără evenimente).
 * Fiecare smoc are 3 animații CSS independente (deplasare · legănare · rotire) cu perioade diferite,
 * așa că mișcarea compusă nu se repetă vizibil. Zero re-randări React: totul e CSS, generat o singură dată.
 */

// generator pseudo-aleator cu sămânță fixă: aceeași „vreme” la fiecare încărcare, fără Math.random la randare
function mulberry32(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

interface Tuft { style: CSSProperties; shape: string; near: boolean }

const TUFTS: Tuft[] = (() => {
  const r = mulberry32(7)
  const between = (a: number, b: number) => a + r() * (b - a)
  return Array.from({ length: 16 }, (_, i) => {
    const depth = r()                                // 0 = departe, 1 = aproape
    const near = depth > 0.78
    const rightward = r() > 0.3                      // briza bate mai ales spre dreapta
    const size = near ? between(56, 80) : between(30, 46) * (0.75 + depth * 0.45)
    const drift = between(55, 95) * (rightward ? 1 : -1)
    const duration = near ? between(26, 36) : between(38, 70)   // ce e aproape trece mai repede (paralaxă)
    return {
      near,
      shape: ['a', 'b', 'c'][i % 3],
      style: {
        left: `${rightward ? between(-12, 35) : between(65, 108)}%`,
        top: `${between(2, 92)}%`,
        width: size, height: size,
        '--dx': `${drift}vw`,
        '--dy': `${between(-22, 10)}vh`,                       // puful urcă ușor
        '--o': (near ? between(0.75, 0.92) : between(0.55, 0.8)).toFixed(2),
        '--t': `${duration.toFixed(1)}s`,
        '--d': `${(-r() * duration).toFixed(1)}s`,             // pornește din mijlocul drumului: ecranul nu e gol la încărcare
        '--sw': `${between(10, 28).toFixed(0)}px`,
        '--sx': `${between(-14, 14).toFixed(0)}px`,
        '--ts': `${between(7, 13).toFixed(1)}s`,
        '--r0': `${between(-40, 40).toFixed(0)}deg`,
        '--r1': `${between(-40, 40).toFixed(0)}deg`,
        '--tr': `${between(9, 18).toFixed(1)}s`,
      } as CSSProperties,
    }
  })
})()

// ── Firele de blană: zeci de fire foarte fine, generate o singură dată (determinist), nu desenate de mână.
interface Hair { d: string; w: number; o: number }
interface HairSpec { n: number; cx: number; cy: number; sx: number; sy: number; angle: number; spread: number; len: [number, number]; back?: number }

function hairs(seed: number, s: HairSpec): Hair[] {
  const r = mulberry32(seed)
  const gauss = () => (r() + r() + r() - 1.5) / 1.5           // aproximativ normal, în [-1, 1]
  const f = (v: number) => v.toFixed(1)
  return Array.from({ length: s.n }, () => {
    const back = s.back !== undefined && r() < s.back          // o parte din fire pleacă în sens opus (capătul șuviței)
    const a = s.angle + (back ? Math.PI : 0) + (r() - 0.5) * s.spread
    const L = (s.len[0] + r() * (s.len[1] - s.len[0])) * (back ? 0.55 : 1)
    const ox = s.cx + gauss() * s.sx, oy = s.cy + gauss() * s.sy
    const ex = ox + Math.cos(a) * L, ey = oy + Math.sin(a) * L
    const bend = (r() - 0.5) * L * 0.6                           // curbură perpendiculară: fire ondulate, nu raze
    const qx = (ox + ex) / 2 - Math.sin(a) * bend, qy = (oy + ey) / 2 + Math.cos(a) * bend
    return { d: `M${f(ox)} ${f(oy)}Q${f(qx)} ${f(qy)} ${f(ex)} ${f(ey)}`, w: 0.8 + r() * 0.7, o: 0.6 + r() * 0.4 }
  })
}

const FULL = Math.PI * 2
const SHAPES: { id: string; cores: { cx: number; cy: number; rx: number; ry: number; rot: number }[]; hairs: Hair[] }[] = [
  { // a: smoc pufos, fire în toate direcțiile, mai dese spre dreapta-sus
    id: 'a', cores: [{ cx: 20, cy: 20, rx: 7.5, ry: 6, rot: -15 }],
    hairs: [...hairs(11, { n: 26, cx: 20, cy: 20, sx: 3.5, sy: 3, angle: 0, spread: FULL, len: [6, 14] }),
            ...hairs(12, { n: 10, cx: 22, cy: 18, sx: 2.5, sy: 2, angle: -0.6, spread: 1.4, len: [10, 17] })],
  },
  { // b: șuviță alungită, ca smulsă din blană
    id: 'b', cores: [{ cx: 20, cy: 21, rx: 9, ry: 3.2, rot: -22 }],
    hairs: hairs(21, { n: 30, cx: 17, cy: 23, sx: 4, sy: 1.6, angle: -0.42, spread: 0.55, len: [12, 22], back: 0.3 }),
  },
  { // c: ghemotoc de vată cu margini scămoșate
    id: 'c', cores: [{ cx: 17, cy: 21, rx: 6.5, ry: 6, rot: 0 }, { cx: 24, cy: 18, rx: 5.5, ry: 5, rot: 0 }, { cx: 22, cy: 25, rx: 5, ry: 4.5, rot: 0 }],
    hairs: hairs(31, { n: 30, cx: 20.5, cy: 21, sx: 5, sy: 4.5, angle: 0, spread: FULL, len: [3.5, 8] }),
  },
]

function FurLayer() {
  return (
    <div className="fur" aria-hidden>
      <svg width="0" height="0" className="absolute">
        <defs>
          {/* estompare fină + umbră roz abia vizibilă: albul se citește pe roz-pal fără contur dur */}
          <filter id="fur-soft" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="0.3" result="b" />
            <feDropShadow in="b" dx="0" dy="0.5" stdDeviation="1.1" floodColor="#D9578A" floodOpacity="0.6" />
          </filter>
          <radialGradient id="fur-core">
            <stop offset="0" stopColor="#fff" stopOpacity="1" />
            <stop offset="0.5" stopColor="#FFFDFB" stopOpacity="0.75" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          {SHAPES.map(s => (
            <symbol key={s.id} id={`fur-${s.id}`} viewBox="0 0 40 40">
              <g filter="url(#fur-soft)">
                {s.cores.map((c, i) => (
                  <ellipse key={i} cx={c.cx} cy={c.cy} rx={c.rx} ry={c.ry} transform={`rotate(${c.rot} ${c.cx} ${c.cy})`} fill="url(#fur-core)" />
                ))}
                <g fill="none" stroke="#fff" strokeLinecap="round">
                  {s.hairs.map((h, i) => <path key={i} d={h.d} strokeWidth={h.w.toFixed(2)} strokeOpacity={h.o.toFixed(2)} />)}
                </g>
              </g>
            </symbol>
          ))}
        </defs>
      </svg>

      {TUFTS.map((t, i) => (
        <span key={i} className={`fur-p${t.near ? ' near' : ''}`} style={t.style}>
          <span className="fur-s">
            <svg viewBox="0 0 40 40"><use href={`#fur-${t.shape}`} /></svg>
          </span>
        </span>
      ))}
    </div>
  )
}

export default memo(FurLayer)
