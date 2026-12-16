import type { Nav } from '../App'
import Cat from '../components/Cat'
import SubjectCard from '../components/SubjectCard'
import { Bar, Glyph, Ring } from '../components/ui'
import { QUESTIONS, SUBJECTS, subjectById } from '../data/subjects'
import { dailyFor, streakFor, useProgress } from '../lib/progress'
import { cloudEnabled } from '../lib/cloud'
import { fmtDuration, mastery } from '../lib/quiz'

const greeting = () => {
  const h = new Date().getHours()
  return h < 5 ? 'Noapte bună' : h < 12 ? 'Bună dimineața' : h < 18 ? 'Bună ziua' : 'Bună seara'
}

export default function Home({ nav }: { nav: Nav }) {
  const p = useProgress()
  const all = mastery(p, QUESTIONS.map(q => q.id))
  const daily = dailyFor(p)
  const streak = streakFor(p)
  const goalDone = daily.count >= daily.goal

  // the "continue" target: active session, else the subject studied most recently, else the first one
  const lastSubject = p.sessions[0]?.subjectId ?? 'succesiuni'
  const continueLabel = nav.active ? `Continuă: ${nav.active.label}` : 'Continuă studiul'
  const onContinue = () => nav.active
    ? nav.resume()
    : nav.start({ subjectId: lastSubject, mode: 'new', label: `${subjectById(lastSubject)!.short} · întrebări noi` })

  return (
    <div className="screen-in">
      {/* ── Hero */}
      <section className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-4 md:pt-2 overflow-x-clip">
        <div className="relative grid md:grid-cols-[1fr_1.1fr] items-center gap-2 md:gap-6">
          <div className="relative z-[3] order-2 md:order-1 stagger">
            <span className="chip">Academia „Ștefan cel Mare” · sesiunea de iarnă</span>
            <h1 className="mt-3 text-[clamp(2rem,5vw,3.25rem)] leading-[1.05] font-semibold">
              {greeting()}{p.name ? `, ${p.name}` : ''}! <br className="hidden sm:block" />
              <span className="text-rose">Învățăm puțin împreună?</span>
            </h1>
            <p className="mt-3 text-ink-soft max-w-md text-[17px]">
              PâsPâs te așteaptă cu {QUESTIONS.length} de întrebări din tematica de examen. Câte puțin în fiecare zi, fără stres.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button className="btn btn-primary" onClick={onContinue}><Glyph name="paw" />{continueLabel}</button>
              <button className="btn btn-soft" onClick={() => nav.go('materii')}>Alege materia</button>
            </div>
            <div className="mt-5 flex flex-wrap gap-2 text-sm font-bold">
              <span className="chip !bg-white !text-ink"><Glyph name="flame" size={16} className="text-rose" /> {streak} {streak === 1 ? 'zi' : 'zile'} la rând</span>
              <span className="chip !bg-white !text-ink"><Glyph name="heart" size={16} className="text-rose" /> {Math.min(daily.count, daily.goal)}/{daily.goal} azi</span>
            </div>
          </div>

          {/* cat framed by giant words (Gloop-style layering) */}
          <div className="relative order-1 md:order-2 h-[min(72vw,360px)] md:h-[470px]">
            <div className="hero-word slide-left absolute z-[1] left-[-2%] top-[2%] text-[clamp(4.2rem,15vw,9.5rem)] opacity-70" aria-hidden>EXAMEN</div>
            <div className="absolute z-[2] left-1/2 -translate-x-1/2 bottom-[2%] w-[min(86vw,440px)] md:w-[520px]">
              <Cat playful hat dropIn mood={goalDone ? 'idle' : 'idle'} say={null} />
            </div>
            <div className="hero-word slide-right absolute z-[3] right-[-1%] bottom-[0%] text-[clamp(3.8rem,13vw,8.5rem)] opacity-80" aria-hidden>PâsPâs</div>
          </div>
        </div>
      </section>

      {/* ── Progress overview */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-6 md:mt-2 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 stagger">
        <div className="card p-4 sm:p-5 flex items-center gap-4 col-span-2 lg:col-span-1">
          <Ring pct={all.pct} size={74}><span className="font-display font-bold text-lg">{all.pct}%</span></Ring>
          <div><div className="text-sm text-ink-soft font-bold">Progres general</div><div className="font-display text-lg font-semibold">{all.mastered} stăpânite</div><div className="text-xs text-ink-soft">din {all.total} întrebări</div></div>
        </div>
        <Stat icon="check" value={Object.keys(p.answers).length} label="întrebări rezolvate" />
        <Stat icon="flame" value={p.streak.best} label="cea mai lungă serie" />
        <div className="card p-4 sm:p-5 col-span-2 lg:col-span-1">
          <div className="flex justify-between text-sm font-bold"><span className="text-ink-soft">Obiectivul de azi</span><span className="text-rose">{Math.min(daily.count, daily.goal)}/{daily.goal}</span></div>
          <div className="mt-3"><Bar pct={Math.round((Math.min(daily.count, daily.goal) / daily.goal) * 100)} label="Obiectiv zilnic" /></div>
          <div className="mt-2 text-xs text-ink-soft">{goalDone ? 'Gata pe azi! PâsPâs poate să tragă un pui de somn.' : `Încă ${daily.goal - daily.count} întrebări și PâsPâs e mândră de tine.`}</div>
        </div>
      </section>

      {/* ── Subjects */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-10">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-2xl sm:text-3xl font-semibold">Materiile tale</h2>
          <button className="text-rose font-bold text-sm hover:underline" onClick={() => nav.go('materii')}>Vezi toate</button>
        </div>
        <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-4 stagger">
          {SUBJECTS.slice(0, 6).map(s => <SubjectCard key={s.id} subject={s} nav={nav} />)}
        </div>
      </section>

      {/* ── Recent activity */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-10">
        <h2 className="text-2xl sm:text-3xl font-semibold">Activitate recentă</h2>
        {p.sessions.length === 0 ? (
          <div className="card mt-4 p-6 flex items-center gap-4">
            <div className="w-24 shrink-0"><Cat mood="study" /></div>
            <p className="text-ink-soft">Încă nu ai nicio sesiune. Începe cu 10 întrebări noi: durează cam 5 minute.</p>
          </div>
        ) : (
          <ul className="mt-4 grid gap-3">
            {p.sessions.slice(0, 4).map(s => {
              const pct = Math.round((s.correct / s.total) * 100)
              return (
                <li key={s.id} className="card p-4 flex items-center gap-4">
                  <Ring pct={pct} size={52} stroke={6}><span className="text-xs font-bold">{pct}%</span></Ring>
                  <div className="flex-1">
                    <div className="font-display font-semibold">{s.label}</div>
                    <div className="text-sm text-ink-soft">{s.correct}/{s.total} corecte · {fmtDuration(s.durationSec)} · {new Date(s.date).toLocaleDateString('ro-RO', { day: 'numeric', month: 'short' })}</div>
                  </div>
                  {s.wrongIds.length > 0 && (
                    <button className="btn btn-ghost !min-h-10 !px-3 text-sm" onClick={() => nav.start({ subjectId: s.subjectId, mode: 'review', label: 'Repet greșelile', ids: s.wrongIds })}>
                      <Glyph name="redo" size={16} /><span className="hidden sm:inline">Repetă greșelile</span>
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <Footer />
    </div>
  )
}

function Stat({ icon, value, label }: { icon: 'check' | 'flame'; value: number; label: string }) {
  return (
    <div className="card p-4 sm:p-5">
      <span className="grid place-items-center w-10 h-10 rounded-2xl bg-blush text-rose"><Glyph name={icon} /></span>
      <div className="mt-2 font-display text-3xl font-semibold leading-none">{value}</div>
      <div className="text-sm text-ink-soft font-bold">{label}</div>
    </div>
  )
}

export function Footer() {
  return (
    <footer className="max-w-6xl mx-auto px-4 sm:px-6 mt-12 text-xs text-ink-soft leading-relaxed max-w-3xl">
      Întrebările sunt create pentru exersare pe baza tematicii oficiale de examen, a Codului civil al RM (inclusiv modificările Legii nr. 251/2025) și a Codului de procedură penală. Verifică-le întotdeauna cu suportul de curs și cu redacția legii în vigoare. {cloudEnabled
        ? 'Fără cont, progresul se păstrează doar în acest browser; cu cont, se salvează în cloud.'
        : 'Progresul se păstrează doar în acest browser.'}
    </footer>
  )
}
