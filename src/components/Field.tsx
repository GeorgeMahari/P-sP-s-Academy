import { useId, useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { Glyph, type GlyphName } from './ui'

type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'className'>

/** Câmp de text cu etichetă, iconiță în față și text de ajutor/eroare legat prin aria-describedby. */
export function Field({ label, icon, hint, error, trail, ...input }: InputProps & {
  label: string; icon: GlyphName; hint?: string; error?: string; trail?: ReactNode
}) {
  const id = useId()
  const help = error || hint
  return (
    <div className="mt-3.5">
      <label htmlFor={id} className="block text-sm font-bold">{label}</label>
      <div className="field">
        <span className="lead"><Glyph name={icon} size={20} /></span>
        <input id={id} {...input} aria-invalid={error ? true : undefined} aria-describedby={help ? `${id}-help` : undefined} />
        {trail}
      </div>
      {help && <p id={`${id}-help`} className={`mt-1 text-xs ${error ? 'text-bad font-bold' : 'text-ink-soft'}`}>{help}</p>}
    </div>
  )
}

/** Parolă cu buton „arată / ascunde”; iconița se schimbă prin crossfade cu blur. */
export function PasswordField(props: InputProps & { label: string; hint?: string; error?: string }) {
  const [show, setShow] = useState(false)
  return (
    <Field {...props} icon="lock" type={show ? 'text' : 'password'}
      trail={
        <button type="button" className="trail" onClick={() => setShow(s => !s)}
          aria-label={show ? 'Ascunde parola' : 'Arată parola'} aria-pressed={show}>
          <span className="icon-swap" data-state={show ? 'b' : 'a'}>
            <span className="a"><Glyph name="eye" size={20} /></span>
            <span className="b"><Glyph name="eyeOff" size={20} /></span>
          </span>
        </button>
      } />
  )
}

/** Zona de mesaje de sub formular: eroare (role=alert) sau confirmare (role=status). */
export function FormMessage({ error, info }: { error?: string; info?: string }) {
  return (
    <div className="msg mt-3 text-sm font-bold">
      {error && <p key={error} role="alert" className="text-bad">{error}</p>}
      {!error && info && <p key={info} role="status" className="text-ok">{info}</p>}
    </div>
  )
}
