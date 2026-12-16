/** Culorile avatarului: degradeuri pastel din paleta site-ului; capătul închis asigură contrastul textului alb. */
export const AVATAR_COLORS: { id: string; label: string; from: string; to: string }[] = [
  { id: 'rose', label: 'Roz', from: '#F7A8C4', to: '#E0628F' },
  { id: 'lavender', label: 'Lavandă', from: '#CDB9F7', to: '#8C6FD8' },
  { id: 'mint', label: 'Mentă', from: '#A8E6CF', to: '#3E9E7C' },
  { id: 'peach', label: 'Piersică', from: '#FFCBA4', to: '#D97F48' },
  { id: 'sky', label: 'Cer', from: '#A8D4F7', to: '#4F84D1' },
  { id: 'honey', label: 'Miere', from: '#FFDF8A', to: '#C98A12' },
]

export const AVATAR_ICONS: { id: string; label: string }[] = [
  { id: 'initial', label: 'Inițiala' },
  { id: 'paw', label: 'Lăbuță' },
  { id: 'heart', label: 'Inimă' },
  { id: 'star', label: 'Stea' },
  { id: 'crown', label: 'Coroană' },
  { id: 'moon', label: 'Lună' },
  { id: 'sparkle', label: 'Sclipici' },
  { id: 'flame', label: 'Flacără' },
]

export const avatarColor = (id: string) => AVATAR_COLORS.find(c => c.id === id) ?? AVATAR_COLORS[0]
export const avatarGradient = (id: string) => { const c = avatarColor(id); return `linear-gradient(135deg, ${c.from}, ${c.to})` }
export const initialOf = (name: string, email?: string) => (name || email || '?').trim().charAt(0).toUpperCase()
