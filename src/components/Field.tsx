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

/**
 * Parolă + confirmare, cu o listă de verificare care se bifează în timp ce scrii
 * (în loc de o eroare apărută abia la trimitere).
 */
export function NewPasswordFields({ pw, pw2, onPw, onPw2, labels = ['Parolă', 'Repetă parola'], autoFocus }: {
  pw: string; pw2: string; onPw: (v: string) => void; onPw2: (v: string) => void; labels?: [string, string]; autoFocus?: boolean
}) {
  const longEnough = pw.length >= 6
  const match = pw2.length > 0 && pw === pw2
  const mismatch = pw2.length > 0 && !pw.startsWith(pw2) && pw !== pw2   // greșit deja, nu doar neterminat
  return (
    <>
      <PasswordField label={labels[0]} autoComplete="new-password" value={pw} onChange={e => onPw(e.target.value)} autoFocus={autoFocus} />
      <PasswordField label={labels[1]} autoComplete="new-password" value={pw2} onChange={e => onPw2(e.target.value)}
        error={mismatch ? 'Parolele nu coincid. Verifică ce ai scris.' : undefined} />
      <ul className="mt-3 grid gap-1.5 text-sm" aria-live="polite">
        <Check ok={longEnough} text={longEnough ? 'Cel puțin 6 caractere' : `Cel puțin 6 caractere (mai ${6 - pw.length})`} />
        <Check ok={match} text="Parolele coincid" />
      </ul>
    </>
  )
}

function Check({ ok, text }: { ok: boolean; text: string }) {
  return (
    <li className={`flex items-center gap-2 font-bold transition-colors ${ok ? 'text-ok' : 'text-ink-soft'}`}>
      <span className={`grid place-items-center w-5 h-5 rounded-full transition-[background,transform] duration-300 ${ok ? 'bg-ok text-white scale-110' : 'bg-blush text-ink-soft/60'}`}>
        <Glyph name={ok ? 'check' : 'x'} size={12} />
      </span>
      {text}
      <span className="sr-only">{ok ? ': îndeplinit' : ': încă nu'}</span>
    </li>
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
