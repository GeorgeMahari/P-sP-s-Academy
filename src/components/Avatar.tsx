import { avatarGradient, initialOf } from '../lib/avatar'
import { Glyph, type GlyphName } from './ui'

export function Avatar({ name, email, color, icon, size = 80, className = '' }: {
  name: string; email?: string; color: string; icon: string; size?: number; className?: string
}) {
  return (
    <div className={`avatar shrink-0 ${className}`} aria-hidden
      style={{ width: size, height: size, borderRadius: size * 0.36, fontSize: size * 0.45, background: avatarGradient(color) }}>
      {icon === 'initial' ? initialOf(name, email) : <Glyph name={icon as GlyphName} size={size * 0.5} />}
    </div>
  )
}
