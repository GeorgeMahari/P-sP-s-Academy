import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { User } from '@supabase/supabase-js'
import type { Nav } from '../App'
import { Avatar } from '../components/Avatar'
import { AVATAR_COLORS, AVATAR_ICONS, avatarGradient, initialOf } from '../lib/avatar'
import { Field, FormMessage, NewPasswordFields } from '../components/Field'
import { Glyph, Ring, type GlyphName } from '../components/ui'
import { QUESTIONS } from '../data/subjects'
import { signOut, updatePassword, useCloud, type SyncStatus } from '../lib/cloud'
import { setName, setProfile, streakFor, useProgress } from '../lib/progress'
import { fmtDuration, mastery } from '../lib/quiz'
import { Footer } from './Home'

export default function Profile({ user, nav }: { user: User; nav: Nav }) {
  const { status, lastSync, recovery } = useCloud()
  const p = useProgress()
  const [leaving, setLeaving] = useState(false)
  const all = mastery(p, QUESTIONS.map(q => q.id))
  const totalTime = p.sessions.reduce((a, s) => a + s.durationSec, 0)
  const since = new Date(user.created_at).toLocaleDateString('ro-RO', { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <div className="screen-in max-w-6xl mx-auto px-4 sm:px-6 pt-6">
      <h1 className="text-[clamp(2rem,5vw,3rem)] font-semibold leading-tight">Profilul meu</h1>

      {/* ── Cartea de vizită */}
      <section className="mt-5 card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-5">
        <Avatar name={p.name} email={user.email} color={p.profile.color} icon={p.profile.icon} />
        <div className="min-w-0 flex-1">
          <div className="font-display text-2xl font-semibold truncate">{p.name || 'Student PâsPâs'}</div>
          {p.profile.motto && <div className="text-rose font-semibold italic truncate">„{p.profile.motto}”</div>}
          <div className="text-ink-soft truncate">{user.email}</div>
          <div className="mt-2 flex flex-wrap gap-2">
            <span className="chip"><Glyph name="sparkle" size={14} /> Membru din {since}</span>
            <SyncChip status={status} lastSync={lastSync} />
          </div>
        </div>
        <button className="btn btn-soft self-start sm:self-center" disabled={leaving} aria-busy={leaving}
          onClick={async () => { setLeaving(true); await signOut(); setLeaving(false); nav.go('acasa') }}>
          <Glyph name="logout" />{leaving ? 'Se salvează…' : 'Ieși din cont'}
        </button>
      </section>

      {recovery && <RecoveryCard />}

      {/* ── Pe scurt */}
      <section className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-3 stagger">
        <div className="card p-4 sm:p-5 flex items-center gap-3">
          <Ring pct={all.pct} size={60} stroke={7}><span className="font-display font-bold">{all.pct}%</span></Ring>
          <div className="text-sm font-bold text-ink-soft leading-tight">stăpânit<br />în total</div>
        </div>
        <Mini value={Object.keys(p.answers).length} label="întrebări rezolvate" />
        <Mini value={`${streakFor(p)} / ${p.streak.best}`} label="serie actuală / record" />
        <Mini value={fmtDuration(totalTime)} label={p.sessions.length === 1 ? '1 sesiune de studiu' : `${p.sessions.length} sesiuni de studiu`} />
      </section>
      <button className="mt-3 text-sm font-bold text-rose hover:underline underline-offset-2 min-h-11" onClick={() => nav.go('progres')}>
        Vezi progresul detaliat pe materii →
      </button>

      {/* ── Setări */}
      <section className="mt-6 grid lg:grid-cols-[1.25fr_1fr] gap-4 items-start">
        <CustomizeCard email={user.email ?? ''} />
        {!recovery && <PasswordCard />}
      </section>
      <Footer />
    </div>
  )
}

/** Personalizare: nume, motto, culoarea și iconița avatarului, cu previzualizare live. Totul se salvează automat. */
function CustomizeCard({ email }: { email: string }) {
  const p = useProgress()
  const { color, icon, motto } = p.profile
  return (
    <div className="card p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">Personalizează profilul</h2>
          <p className="text-sm text-ink-soft">Se salvează automat și se vede pe toate dispozitivele.</p>
        </div>
        <Avatar name={p.name} email={email} color={color} icon={icon} size={64} className="transition-[background] duration-300" />
      </div>

      <Field label="Cum să-ți spună PâsPâs?" icon="heart" value={p.name} maxLength={24} placeholder="de ex. Ana" autoComplete="nickname"
        onChange={e => setName(e.target.value.slice(0, 24))} />
      <Field label="Motto" icon="sparkle" value={motto} maxLength={60} placeholder="de ex. Pas cu pas spre sesiune"
        onChange={e => setProfile({ motto: e.target.value.slice(0, 60) })} hint={`${motto.length}/60 · apare sub nume`} />

      <fieldset className="mt-4">
        <legend className="text-sm font-bold">Culoarea avatarului</legend>
        <div className="mt-2 flex flex-wrap gap-2.5" role="radiogroup" aria-label="Culoarea avatarului">
          {AVATAR_COLORS.map(c => (
            <button key={c.id} type="button" role="radio" aria-checked={color === c.id} aria-label={c.label} title={c.label}
              onClick={() => setProfile({ color: c.id })}
              className={`w-11 h-11 rounded-full grid place-items-center text-white transition-transform duration-300 hover:scale-110 ${color === c.id ? 'ring-3 ring-offset-2 ring-rose scale-105' : ''}`}
              style={{ background: `linear-gradient(135deg, ${c.from}, ${c.to})` }}>
              {color === c.id && <Glyph name="check" size={18} />}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-4">
        <legend className="text-sm font-bold">Iconița avatarului</legend>
        <div className="mt-2 grid grid-cols-4 sm:grid-cols-8 gap-2" role="radiogroup" aria-label="Iconița avatarului">
          {AVATAR_ICONS.map(i => {
            const on = icon === i.id
            return (
              <button key={i.id} type="button" role="radio" aria-checked={on} aria-label={i.label} title={i.label}
                onClick={() => setProfile({ icon: i.id })}
                className={`h-12 rounded-2xl grid place-items-center border-2 transition-[transform,border-color,background] duration-300 hover:-translate-y-0.5 ${on ? 'border-rose text-white' : 'border-blush bg-white text-ink-soft hover:border-pink'}`}
                style={on ? { background: avatarGradient(color) } : undefined}>
                {i.id === 'initial'
                  ? <span className="font-display font-bold text-lg">{initialOf(p.name, email)}</span>
                  : <Glyph name={i.id as GlyphName} size={22} />}
              </button>
            )
          })}
        </div>
      </fieldset>
    </div>
  )
}

function SyncChip({ status, lastSync }: { status: SyncStatus; lastSync: number }) {
  const offline = status === 'offline'
  const text = status === 'saving' ? 'Se salvează…'
    : offline ? 'Fără conexiune'
    : lastSync ? `Sincronizat la ${new Date(lastSync).toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' })}`
    : 'Sincronizat'
  return (
    <span role="status" className={`chip ${offline ? 'bg-bad-soft! text-bad!' : 'bg-ok-soft! text-ok!'}`}
      title={offline ? 'Progresul se salvează automat când revine internetul.' : undefined}>
      <Glyph name="cloud" size={14} /> {text}
    </span>
  )
}

function Mini({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="card p-4 sm:p-5">
      <div className="font-display text-2xl sm:text-3xl font-semibold leading-none">{value}</div>
      <div className="text-sm text-ink-soft font-bold mt-1.5">{label}</div>
    </div>
  )
}

/** Formular comun pentru parola nouă (din setări sau după linkul de resetare). */
function NewPasswordForm({ submitLabel, autoFocus = false }: { submitLabel: string; autoFocus?: boolean }) {
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (busy) return
    setError(''); setInfo('')
    if (pw.length < 6) { setError('Parola trebuie să aibă cel puțin 6 caractere.'); return }
    if (pw !== pw2) { setError('Parolele nu coincid.'); return }
    setBusy(true)
    const r = await updatePassword(pw)
    setBusy(false)
    if (!r.ok) { setError(r.error); return }
    setPw(''); setPw2(''); setInfo('Parola a fost schimbată.')
  }

  return (
    <form onSubmit={submit} noValidate>
      <NewPasswordFields pw={pw} pw2={pw2} onPw={setPw} onPw2={setPw2} labels={['Parolă nouă', 'Repetă parola nouă']} autoFocus={autoFocus} />
      <FormMessage error={error} info={info} />
      <button type="submit" className="btn btn-primary w-full mt-2" disabled={busy} aria-busy={busy}>
        {busy ? 'Se salvează…' : submitLabel}
      </button>
    </form>
  )
}

function PasswordCard() {
  return (
    <div className="card p-5 sm:p-6">
      <h2 className="text-xl font-semibold">Schimbă parola</h2>
      <p className="text-sm text-ink-soft">După schimbare rămâi conectat pe acest dispozitiv.</p>
      <NewPasswordForm submitLabel="Salvează parola" />
    </div>
  )
}

function RecoveryCard() {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => { ref.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }) }, [])
  return (
    <section ref={ref} className="mt-4 card p-5 sm:p-6 border-2! border-rose!" aria-labelledby="rec-title">
      <div className="flex items-center gap-3">
        <span className="grid place-items-center w-11 h-11 rounded-2xl bg-blush text-rose"><Glyph name="lock" size={22} /></span>
        <div>
          <h2 id="rec-title" className="text-xl font-semibold">Alege o parolă nouă</h2>
          <p className="text-sm text-ink-soft">Ai intrat prin linkul de resetare. Setează acum parola pe care o vei folosi de acum înainte.</p>
        </div>
      </div>
      <div className="max-w-md"><NewPasswordForm submitLabel="Setează parola" autoFocus /></div>
    </section>
  )
}
