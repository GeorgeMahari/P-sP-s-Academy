import { useState } from 'react'
import type { Nav } from '../App'
import SubjectIcon from '../components/SubjectIcon'
import { Bar, Glyph, Ring } from '../components/ui'
import { QUESTIONS, SUBJECTS, questionsFor } from '../data/subjects'
import { ACHIEVEMENTS } from '../lib/achievements'
import { dailyFor, resetProgress, setGoal, setName, streakFor, useProgress } from '../lib/progress'
import { fmtDuration, mastery } from '../lib/quiz'
import { Footer } from './Home'

export default function Progress({ nav }: { nav: Nav }) {
  const p = useProgress()
  const [confirmReset, setConfirmReset] = useState(false)
  const answers = Object.values(p.answers)
  const attempts = answers.reduce((a, r) => a + r.attempts, 0)
  const corrects = answers.reduce((a, r) => a + r.correctCount, 0)
  const acc = attempts ? Math.round((corrects / attempts) * 100) : 0
  const totalTime = p.sessions.reduce((a, s) => a + s.durationSec, 0)
  const daily = dailyFor(p)
  const all = mastery(p, QUESTIONS.map(q => q.id))

  return (
    <div className="screen-in max-w-6xl mx-auto px-4 sm:px-6 pt-6">
      <h1 className="text-[clamp(2rem,5vw,3rem)] font-semibold leading-tight">Progresul tău</h1>

      <section className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-3 stagger">
        <div className="card p-4 sm:p-5 flex items-center gap-3">
          <Ring pct={all.pct} size={64} stroke={7}><span className="font-display font-bold">{all.pct}%</span></Ring>
          <div className="text-sm font-bold text-ink-soft leading-tight">stăpânit<br />în total</div>
        </div>
        <Big label="acuratețe" value={`${acc}%`} />
        <Big label={`seria actuală · record ${p.streak.best}`} value={`${streakFor(p)} ${streakFor(p) === 1 ? 'zi' : 'zile'}`} />
        <Big label={`${p.sessions.length} sesiuni`} value={fmtDuration(totalTime)} />
      </section>

      <section className="mt-5 grid lg:grid-cols-2 gap-4">
        <div className="card p-5">
          <h2 className="text-xl font-semibold">Obiectiv zilnic</h2>
          <p className="text-sm text-ink-soft">Câte întrebări vrei să rezolvi pe zi? Obiectivul e opțional.</p>
          <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Obiectiv zilnic">
            {[5, 10, 20, 30].map(g => (
              <button key={g} role="radio" aria-checked={daily.goal === g} onClick={() => setGoal(g)}
                className={`btn !min-h-11 ${daily.goal === g ? 'btn-primary' : 'btn-soft'}`}>{g}</button>
            ))}
          </div>
          <div className="mt-4"><Bar pct={Math.round((Math.min(daily.count, daily.goal) / daily.goal) * 100)} label="Obiectiv azi" /></div>
          <div className="mt-1.5 text-sm text-ink-soft">{Math.min(daily.count, daily.goal)} din {daily.goal} azi</div>
        </div>
        <div className="card p-5">
          <h2 className="text-xl font-semibold">Cum să-ți spună PâsPâs?</h2>
          <label htmlFor="name" className="text-sm text-ink-soft">Numele apare în salutul de pe prima pagină.</label>
          <input id="name" value={p.name} onChange={e => setName(e.target.value.slice(0, 24))} placeholder="de ex. Ana"
            className="mt-3 w-full h-12 px-4 rounded-2xl border-2 border-blush bg-white text-base focus:border-rose outline-none" />
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-2xl font-semibold">Pe materii</h2>
        <div className="mt-3 grid md:grid-cols-2 gap-3">
          {SUBJECTS.filter(s => !s.comingSoon).map(s => (
            <div key={s.id} className="card p-5">
              <div className="flex items-center gap-3">
                <SubjectIcon icon={s.icon} tint={s.tint} size={48} />
                <button className="font-display font-semibold text-left hover:text-rose" onClick={() => nav.go(`materie-${s.id}`)}>{s.name}</button>
              </div>
              <ul className="mt-4 grid gap-2.5">
                {s.modules.map(m => {
                  const mm = mastery(p, questionsFor(s.id, m.id).map(q => q.id))
                  return (
                    <li key={m.id} className="grid grid-cols-[1fr_auto] gap-x-3 items-center text-sm">
                      <span className="truncate">{m.title}</span><span className="font-bold text-rose">{mm.pct}%</span>
                      <div className="col-span-2 mt-1"><Bar pct={mm.pct} label={m.title} /></div>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-2xl font-semibold">Realizări</h2>
        <p className="text-sm text-ink-soft">{Object.keys(p.achievements).length} din {ACHIEVEMENTS.length} deblocate</p>
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 stagger">
          {ACHIEVEMENTS.map(a => {
            const got = p.achievements[a.id]
            return (
              <div key={a.id} className={`card p-4 ${got ? '' : 'opacity-55 grayscale'}`}>
                <span className={`grid place-items-center w-12 h-12 rounded-2xl ${got ? 'bg-gradient-to-br from-pink to-rose text-white' : 'bg-blush text-ink-soft'}`}><Glyph name={a.emojiless} size={24} /></span>
                <div className="mt-2 font-display font-semibold leading-tight">{a.title}</div>
                <div className="text-xs text-ink-soft mt-0.5">{a.description}</div>
                {got && <div className="text-[11px] font-bold text-rose mt-1">{new Date(got).toLocaleDateString('ro-RO')}</div>}
              </div>
            )
          })}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-2xl font-semibold">Istoric</h2>
        {p.sessions.length === 0 ? <p className="text-ink-soft mt-2">Nicio sesiune încă.</p> : (
          <ul className="mt-3 card divide-y divide-blush">
            {p.sessions.slice(0, 15).map(s => (
              <li key={s.id} className="p-4 flex justify-between gap-3 text-sm">
                <span className="font-semibold">{s.label}</span>
                <span className="text-ink-soft shrink-0">{s.correct}/{s.total} · {new Date(s.date).toLocaleDateString('ro-RO', { day: 'numeric', month: 'short' })}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-8">
        {!confirmReset ? (
          <button className="text-sm font-bold text-ink-soft hover:text-bad" onClick={() => setConfirmReset(true)}>Resetează tot progresul</button>
        ) : (
          <div className="card p-4 flex flex-wrap items-center gap-3">
            <span className="text-sm font-bold">Sigur? Se șterg răspunsurile, seriile și realizările. Nu se poate anula.</span>
            <button className="btn !min-h-10 bg-bad text-white" onClick={() => { resetProgress(); setConfirmReset(false) }}>Da, resetează</button>
            <button className="btn btn-soft !min-h-10" onClick={() => setConfirmReset(false)}>Anulează</button>
          </div>
        )}
      </section>
      <Footer />
    </div>
  )
}

function Big({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-4 sm:p-5">
      <div className="font-display text-2xl sm:text-3xl font-semibold leading-none">{value}</div>
      <div className="text-sm text-ink-soft font-bold mt-1.5">{label}</div>
    </div>
  )
}
