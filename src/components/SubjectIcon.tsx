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
  constitution: (
    <g>
      <path d="M12 14 q10 -4 20 2 q10 -6 20 -2 v36 q-10 -4 -20 2 q-10 -6 -20 -2z" fill="#9DC2F5" stroke="#5E93DE" strokeWidth="2" strokeLinejoin="round" />
      <path d="M32 16 v36" stroke="#5E93DE" strokeWidth="2" />
      <path d="M42 22 l1.6 3.3 3.6 .5 -2.6 2.5 .6 3.6 -3.2 -1.7 -3.2 1.7 .6 -3.6 -2.6 -2.5 3.6 -.5z" fill="#FFD36E" />
      <Face x={22} y={30} s={0.7} />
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
  detective: (
    <g>
      <path d="M12 30 q20 -22 40 0 z" fill="#D59BCB" stroke="#B26FA6" strokeWidth="2" strokeLinejoin="round" />
      <rect x="8" y="28" width="48" height="6" rx="3" fill="#B26FA6" />
      <circle cx="32" cy="44" r="10" fill="#fff" stroke="#B26FA6" strokeWidth="2" />
      <Face x={32} y={43} s={0.75} />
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
  shield: (
    <g>
      <path d="M32 8 L52 16 V32 C52 44 42 52 32 56 C22 52 12 44 12 32 V16 Z" fill="#A7B6F3" stroke="#6F84DF" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M32 18 l3 6 6.6 1 -4.8 4.6 1.2 6.6 -6 -3.2 -6 3.2 1.2 -6.6 -4.8 -4.6 6.6 -1z" fill="#FFD36E" />
      <Face x={32} y={43} s={0.65} />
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
