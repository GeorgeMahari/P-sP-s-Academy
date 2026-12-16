import { useState, type FormEvent } from 'react'
import type { Nav } from '../App'
import Cat from '../components/Cat'
import { Glyph } from '../components/ui'
import { signIn, signOut, signUp, useCloud } from '../lib/cloud'
import { useProgress } from '../lib/progress'
import { Footer } from './Home'

export default function Account({ nav }: { nav: Nav }) {
  const { user, ready } = useCloud()
  return (
    <div className="screen-in max-w-6xl mx-auto px-4 sm:px-6 pt-6">
      <h1 className="text-[clamp(2rem,5vw,3rem)] font-semibold leading-tight">Contul meu</h1>
      <p className="text-ink-soft mt-1 max-w-prose">
        Cu un cont, progresul tău se salvează în cloud și îl regăsești pe orice telefon sau calculator.
      </p>
      <div className="mt-5 max-w-md">
        {!ready ? <div className="card p-6 text-ink-soft" aria-busy="true">Se încarcă…</div>
          : user ? <SignedIn email={user.email ?? ''} nav={nav} />
          : <AuthForm />}
      </div>
      <Footer />
    </div>
  )
}

function AuthForm() {
  const [mode, setMode] = useState<'in' | 'up'>('in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const up = mode === 'up'

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (busy) return
    setError(''); setInfo('')
    if (up && password.length < 6) { setError('Parola trebuie să aibă cel puțin 6 caractere.'); return }
    setBusy(true)
    const r = up ? await signUp(email, password) : await signIn(email, password)
    setBusy(false)
    if (!r.ok) setError(r.error)
    else if (r.needsConfirm) { setInfo(`Ți-am trimis un email la ${email.trim()}. Apasă pe linkul din el, apoi intră în cont.`); setMode('in'); setPassword('') }
  }

  const field = 'mt-1.5 w-full h-12 px-4 rounded-2xl border-2 border-blush bg-white text-base focus:border-rose outline-none'
  return (
    <form onSubmit={submit} className="card p-5 sm:p-6">
      <h2 className="text-xl font-semibold">{up ? 'Creează un cont' : 'Intră în cont'}</h2>
      {!up && <p className="text-sm text-ink-soft">Progresul de pe acest dispozitiv se păstrează și se adaugă în cont.</p>}

      <label className="block mt-4 text-sm font-bold" htmlFor="email">Email</label>
      <input id="email" type="email" required autoComplete="email" inputMode="email" value={email}
        onChange={e => setEmail(e.target.value)} className={field} placeholder="nume@exemplu.com" />

      <label className="block mt-3 text-sm font-bold" htmlFor="password">Parolă</label>
      <input id="password" type="password" required minLength={up ? 6 : undefined} autoComplete={up ? 'new-password' : 'current-password'}
        value={password} onChange={e => setPassword(e.target.value)} className={field} aria-describedby={up ? 'pw-hint' : undefined} />
      {up && <p id="pw-hint" className="mt-1 text-xs text-ink-soft">Cel puțin 6 caractere.</p>}

      <div aria-live="polite" className="min-h-6 mt-3 text-sm font-bold">
        {error && <p role="alert" className="text-bad">{error}</p>}
        {info && <p className="text-ok">{info}</p>}
      </div>

      <button type="submit" className="btn btn-primary w-full mt-1" disabled={busy} aria-busy={busy}>
        {busy ? (up ? 'Se creează contul…' : 'Se conectează…') : (up ? 'Creează contul' : 'Intră în cont')}
      </button>

      <p className="mt-4 text-sm text-center text-ink-soft">
        {up ? 'Ai deja cont?' : 'Nu ai cont?'}{' '}
        <button type="button" className="font-bold text-rose underline underline-offset-2 min-h-11 px-1"
          onClick={() => { setMode(up ? 'in' : 'up'); setError(''); setInfo('') }}>
          {up ? 'Intră în cont' : 'Creează unul'}
        </button>
      </p>
    </form>
  )
}

function SignedIn({ email, nav }: { email: string; nav: Nav }) {
  const { status, lastSync } = useCloud()
  const p = useProgress()
  const [leaving, setLeaving] = useState(false)
  const label = status === 'saving' ? 'Se salvează…'
    : status === 'offline' ? 'Fără conexiune: se salvează automat când revii online'
    : lastSync ? `Sincronizat la ${new Date(lastSync).toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' })}`
    : 'Sincronizat'

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <span className="grid place-items-center w-12 h-12 rounded-2xl bg-gradient-to-br from-pink to-rose text-white"><Glyph name="user" size={24} /></span>
        <div className="min-w-0">
          <div className="font-display font-semibold truncate">{p.name || 'Contul tău'}</div>
          <div className="text-sm text-ink-soft truncate">{email}</div>
        </div>
      </div>
      <div className={`mt-4 flex items-center gap-2 text-sm font-bold ${status === 'offline' ? 'text-bad' : 'text-ok'}`} role="status">
        <Glyph name="cloud" size={18} />{label}
      </div>
      <div className="mt-4 w-28 mx-auto"><Cat mood="happy" /></div>
      <div className="mt-4 grid gap-2">
        <button className="btn btn-primary" onClick={() => nav.go('progres')}>Vezi progresul</button>
        <button className="btn btn-soft" disabled={leaving} aria-busy={leaving}
          onClick={async () => { setLeaving(true); await signOut(); setLeaving(false) }}>
          {leaving ? 'Se salvează și iese…' : 'Ieși din cont'}
        </button>
      </div>
    </div>
  )
}
