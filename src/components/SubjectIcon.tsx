import type React from 'react'
import type { IconKey } from '../data/types'

/** Small kawaii illustrations, one per discipline. Each has a tiny face for consistency. */
const Face = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx="-5" cy="0" r="1.8" fill="#3A2733" />
    <circle cx="5" cy="0" r="1.8" fill="#3A2733" />
    <path d="M-2 3 q2 2 4 0" stroke="#3A2733" strokeWidth="1.3" fill="none" strokeLinecap="round" />
    <ellipse cx="-8.5" cy="3.5" rx="2.4" ry="1.4" fill="#F7A8C4" />
    <ellipse cx="8.5" cy="3.5" rx="2.4" ry="1.4" fill="#F7A8C4" />
  </g>
)

const icons: Record<IconKey, React.JSX.Element> = {
  testament: (
    <g>
      <rect x="14" y="10" width="34" height="42" rx="6" fill="#fff" stroke="#EC78A5" strokeWidth="2.5" />
      <path d="M21 20 h20 M21 26 h14" stroke="#F7A8C4" strokeWidth="2.5" strokeLinecap="round" />
      <Face x={31} y={36} s={0.9} />
      <path d="M44 44 c-3 -5 -9 -2 -6 3 l6 6 6 -6 c3 -5 -3 -8 -6 -3z" fill="#EC78A5" />
    </g>
  ),
  courthouse: (
    <g>
      <path d="M8 24 L32 10 L56 24 Z" fill="#B79CF0" stroke="#8C6FD8" strokeWidth="2" strokeLinejoin="round" />
      <rect x="12" y="24" width="40" height="5" rx="2" fill="#8C6FD8" />
      {[16, 26, 36, 46].map(x => <rect key={x} x={x - 2.5} y="29" width="5" height="18" rx="2" fill="#fff" stroke="#B79CF0" strokeWidth="1.5" />)}
      <rect x="9" y="47" width="46" height="6" rx="3" fill="#8C6FD8" />
      <Face x={32} y={19} s={0.7} />
    </g>
  ),
  gavel: (
    <g>
      <rect x="14" y="14" width="26" height="14" rx="5" transform="rotate(-35 27 21)" fill="#F4A06B" stroke="#D97F48" strokeWidth="2" />
      <rect x="28" y="28" width="7" height="26" rx="3.5" transform="rotate(-35 31 41)" fill="#D97F48" />
      <rect x="10" y="48" width="26" height="7" rx="3.5" fill="#F4A06B" />
      <Face x={25} y={20} s={0.75} />
    </g>
  ),
  scales: (
    <g>
      <path d="M32 12 V50" stroke="#4CB596" strokeWidth="3" strokeLinecap="round" />
      <path d="M14 20 H50" stroke="#4CB596" strokeWidth="3" strokeLinecap="round" />
      <path d="M8 36 L14 22 L20 36 Z M44 36 L50 22 L56 36 Z" fill="none" stroke="#4CB596" strokeWidth="2" strokeLinejoin="round" />
      <path d="M6 36 h16 a8 6 0 0 1 -16 0z M42 36 h16 a8 6 0 0 1 -16 0z" fill="#9FDDC8" />
      <rect x="22" y="50" width="20" height="5" rx="2.5" fill="#4CB596" />
      <circle cx="32" cy="12" r="4" fill="#9FDDC8" stroke="#4CB596" strokeWidth="2" />
    </g>
  ),
  fingerprint: (
    <g>
      <g fill="none" stroke="#E7B43E" strokeWidth="2" strokeLinecap="round">
        <path d="M14 30 a10 10 0 0 1 20 0 v6" /><path d="M18 30 a6 6 0 0 1 12 0 v8" /><path d="M24 30 v10" />
      </g>
      <circle cx="38" cy="30" r="14" fill="#FFF6DC" fillOpacity=".7" stroke="#D99A1F" strokeWidth="3" />
      <path d="M48 40 L56 50" stroke="#D99A1F" strokeWidth="5" strokeLinecap="round" />
      <Face x={38} y={29} s={0.75} />
    </g>
  ),
  stamp: (
    <g>
      <rect x="24" y="10" width="16" height="20" rx="8" fill="#9ACD7A" stroke="#6BAA48" strokeWidth="2" />
      <rect x="14" y="30" width="36" height="10" rx="4" fill="#6BAA48" />
      <rect x="10" y="42" width="44" height="10" rx="4" fill="#fff" stroke="#9ACD7A" strokeWidth="2" />
      <Face x={32} y={20} s={0.65} />
    </g>
  ),
  whistle: (
    <g>
      <path d="M14 26 h24 a12 12 0 1 1 -12 12 h-12 z" fill="#FF9EA8" stroke="#E5677F" strokeWidth="2" strokeLinejoin="round" />
      <rect x="10" y="22" width="18" height="8" rx="3" fill="#E5677F" />
      <circle cx="38" cy="38" r="4" fill="#fff" />
      <path d="M48 16 l4 -5 M52 22 l6 -2" stroke="#E5677F" strokeWidth="2.5" strokeLinecap="round" />
    </g>
  ),
  leaf: (
    <g>
      <path d="M32 54 C14 48 10 30 18 12 C34 14 50 24 46 42 C44 50 38 54 32 54 Z" fill="#8FD6A0" stroke="#4CAF6A" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M32 54 Q28 36 20 18" stroke="#4CAF6A" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M48 12 q4 3 2 7 q-4 -1 -2 -7z" fill="#7EC3F0" />
      <Face x={34} y={38} s={0.7} />
    </g>
  ),
  car: (
    <g>
      <path d="M10 40 V32 q0 -3 3 -4 l7 -2 l6 -9 q2 -2 4 -2 h10 q3 0 4 2 l5 9 q5 1 5 6 v8 z" fill="#FFC872" stroke="#E39A2F" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M27 26 l4 -7 h8 l4 7 z" fill="#fff" stroke="#E39A2F" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="20" cy="42" r="6" fill="#5B4A55" stroke="#fff" strokeWidth="2" />
      <circle cx="44" cy="42" r="6" fill="#5B4A55" stroke="#fff" strokeWidth="2" />
      <Face x={32} y={33} s={0.6} />
    </g>
  ),
  family: (
    <g>
      <path d="M10 30 L32 12 L54 30" fill="none" stroke="#E5677F" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M15 28 V52 H49 V28" fill="#FFD3DB" stroke="#E5677F" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M32 46 c-5 -4 -9 -7 -9 -11 a4.5 4.5 0 0 1 9 -1 a4.5 4.5 0 0 1 9 1 c0 4 -4 7 -9 11z" fill="#EC78A5" />
      <Face x={32} y={37} s={0.55} />
    </g>
  ),
}

export default function SubjectIcon({ icon, tint, size = 56 }: { icon: IconKey; tint: string; size?: number }) {
  return (
    <span className="grid place-items-center rounded-[20px] shrink-0" style={{ background: tint, width: size, height: size }} aria-hidden>
      <svg viewBox="0 0 64 64" width={size * 0.82} height={size * 0.82}>{icons[icon]}</svg>
    </span>
  )
}
