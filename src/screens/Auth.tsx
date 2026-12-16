import { useState, type FormEvent } from 'react'
import { Field, FormMessage, NewPasswordFields, PasswordField } from '../components/Field'
import { Glyph, type GlyphName } from '../components/ui'
import { resetPassword, signIn, signUp } from '../lib/cloud'
import { Footer } from './Home'

type Mode = 'in' | 'up' | 'reset'

const COPY: Record<Mode, { title: string; accent: string; lead: string }> = {
  in: { title: 'Bine ai revenit!', accent: 'PâsPâs te-a așteptat.', lead: 'Intră în cont și continui exact de unde ai rămas, pe orice dispozitiv.' },
  up: { title: 'Hai să-ți facem cont,', accent: 'durează un minut.', lead: 'Progresul tău se salvează în cloud: răspunsuri, serii, realizări. Nu se mai pierde nimic.' },
  reset: { title: 'Ai uitat parola?', accent: 'Se întâmplă.', lead: 'Scrie emailul contului și îți trimitem un link pentru o parolă nouă.' },
}

const PERKS: { icon: GlyphName; title: string; text: string }[] = [
  { icon: 'cloud', title: 'Salvat automat', text: 'Fiecare răspuns ajunge în cloud în câteva secunde.' },
  { icon: 'heart', title: 'Pe orice dispozitiv', text: 'Începi pe telefon, continui pe laptop.' },
  { icon: 'flame', title: 'Seriile rămân', text: 'Zilele la rând și realizările nu se mai pierd.' },
]

export default function Auth() {
  const [mode, setMode] = useState<Mode>('in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [password2, setPassword2] = useState('')
  const [nick, setNick] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const c = COPY[mode]

  const switchTo = (m: Mode) => { setMode(m); setError(''); setInfo(''); setPassword2(''); if (m !== 'in') setPassword('') }

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (busy) return
    setError(''); setInfo('')
    if (mode === 'up' && !nick.trim()) { setError('Spune-ne cum să-ți spunem.'); return }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) { setError('Scrie o adresă de email validă.'); return }
    if (mode !== 'reset' && !password) { setError('Scrie parola.'); return }
    if (mode === 'up' && password.length < 6) { setError('Parola trebuie să aibă cel puțin 6 caractere.'); return }
    if (mode === 'up' && password !== password2) { setError('Parolele nu coincid.'); return }
    setBusy(true)
    const r = mode === 'in' ? await signIn(email, password) : mode === 'up' ? await signUp(email, password, nick) : await resetPassword(email)
    setBusy(false)
    if (!r.ok) { setError(r.error); return }
    if (mode === 'reset') { setInfo(`Gata! Verifică emailul ${email.trim()} (și folderul Spam) și apasă pe link.`); return }
    if ('needsConfirm' in r && r.needsConfirm) {
      setMode('in'); setPassword('')
      setInfo(`Ți-am trimis un email la ${email.trim()}. Apasă pe linkul din el, apoi intră în cont.`)
    }
    // la login reușit, App duce utilizatorul pe Profil
  }

  const submitLabel = busy
    ? (mode === 'in' ? 'Se conectează…' : mode === 'up' ? 'Se creează contul…' : 'Se trimite…')
    : (mode === 'in' ? 'Intră în cont' : mode === 'up' ? 'Creează contul' : 'Trimite linkul')

  return (
    <div className="screen-in max-w-6xl mx-auto px-4 sm:px-6 pt-6">
      <div className="grid md:grid-cols-[1fr_minmax(0,440px)] gap-6 md:gap-12 items-start">
        {/* ── Stânga: mesaj + beneficii */}
        <section className="stagger md:pt-6">
          <span className="chip"><Glyph name="user" size={14} /> Contul tău PâsPâs</span>
          <h1 className="mt-3 text-[clamp(2rem,5vw,3.25rem)] leading-[1.05] font-semibold">
            {c.title} <br className="hidden sm:block" /><span className="text-rose">{c.accent}</span>
          </h1>
          <p className="mt-3 text-ink-soft max-w-md text-[17px]">{c.lead}</p>
          <ul className="mt-6 hidden md:grid gap-3 max-w-md">
            {PERKS.map(p => (
              <li key={p.title} className="card p-4 flex items-center gap-3">
                <span className="grid place-items-center w-11 h-11 rounded-2xl bg-blush text-rose shrink-0"><Glyph name={p.icon} size={22} /></span>
                <div><div className="font-display font-semibold leading-tight">{p.title}</div><div className="text-sm text-ink-soft">{p.text}</div></div>
              </li>
            ))}
          </ul>
        </section>

        {/* ── Dreapta: formularul */}
        <section>
          <form onSubmit={submit} noValidate className="card relative z-2 p-5 sm:p-7 bg-white/95!">
            {mode === 'reset' ? (
              <button type="button" onClick={() => switchTo('in')} className="flex items-center gap-1 text-sm font-bold text-ink-soft hover:text-rose min-h-11 -mt-2">
                <Glyph name="back" size={18} /> Înapoi la autentificare
              </button>
            ) : (
              <div className="seg" role="tablist" aria-label="Alege" style={{ ['--i' as string]: mode === 'up' ? 1 : 0 }}>
                <span className="pill" aria-hidden />
                <button type="button" role="tab" aria-selected={mode === 'in'} onClick={() => switchTo('in')}>Intră în cont</button>
                <button type="button" role="tab" aria-selected={mode === 'up'} onClick={() => switchTo('up')}>Cont nou</button>
              </div>
            )}

            {mode === 'up' && (
              <Field label="Cum să-ți spunem?" icon="heart" autoComplete="nickname" placeholder="de ex. Ana" maxLength={24}
                value={nick} onChange={e => setNick(e.target.value)} hint="Apare în salut și pe profil. Îl poți schimba oricând." autoFocus />
            )}

            <Field label="Email" icon="mail" type="email" autoComplete="email" inputMode="email" placeholder="nume@exemplu.com"
              value={email} onChange={e => setEmail(e.target.value)} autoFocus={mode !== 'up'} />

            {mode === 'in' && (
              <PasswordField label="Parolă" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} />
            )}
            {mode === 'up' && (
              <NewPasswordFields pw={password} pw2={password2} onPw={setPassword} onPw2={setPassword2} />
            )}

            {mode === 'in' && (
              <div className="flex justify-end">
                <button type="button" onClick={() => switchTo('reset')} className="text-sm font-bold text-rose hover:underline underline-offset-2 min-h-11 px-1">
                  Ai uitat parola?
                </button>
              </div>
            )}

            <FormMessage error={error} info={info} />

            <button type="submit" className="btn btn-primary w-full mt-2" disabled={busy} aria-busy={busy}>
              {!busy && <Glyph name={mode === 'reset' ? 'mail' : 'paw'} />}{submitLabel}
            </button>

            {mode === 'up' && (
              <p className="mt-4 text-xs text-ink-soft text-center">
                Creând un cont, progresul de pe acest dispozitiv se adaugă în contul nou.
              </p>
            )}
          </form>
        </section>
      </div>
      <Footer />
    </div>
  )
}
