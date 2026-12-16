import { useState } from 'react'
import type { Nav } from '../App'
import Cat from '../components/Cat'
import { Bar, Glyph, Ring } from '../components/ui'
import { QUESTION_BY_ID, SUBJECTS, questionsFor } from '../data/subjects'
import { dailyFor, useProgress } from '../lib/progress'
import { fmtDuration, isCorrect, mastery, scoreSession, type QuizSession } from '../lib/quiz'

const message = (pct: number) =>
  pct === 100 ? 'Perfect! PâsPâs e cea mai mândră pisică din Academie.'
    : pct >= 80 ? 'Excelent! Mai e foarte puțin până la nota maximă.'
      : pct >= 60 ? 'Foarte bine! Repetă greșelile și ești gata.'
        : pct >= 40 ? 'E un început bun. Citește explicațiile și mai încercăm o dată.'
          : 'Nu te descuraja: fiecare greșeală de azi e un punct câștigat la examen.'

export default function Results({ session, nav }: { session: QuizSession; nav: Nav }) {
  const p = useProgress()
  const sc = scoreSession(session)
  const rec = p.sessions.find(s => s.id === session.id)
  const duration = rec?.durationSec ?? Math.round((Date.now() - session.startedAt) / 1000)
  const daily = dailyFor(p)
  const goalDone = daily.count >= daily.goal
  const [open, setOpen] = useState<string | null>(null)
  const wrongItems = session.items.filter(i => i.submitted && !isCorrect(i))
  const skipped = session.items.filter(i => !i.submitted).length

  return (
    <div className="screen-in max-w-5xl mx-auto px-4 sm:px-6 pt-6">
      <section className="card p-5 sm:p-8 grid md:grid-cols-[1fr_1.2fr] gap-6 items-center relative overflow-hidden">
        {sc.pct >= 80 && (
          <div className="confetti absolute inset-x-0 top-0 h-0" aria-hidden>
            {Array.from({ length: 22 }, (_, i) => (
              <i key={i} style={{ left: `${(i * 37) % 100}%`, background: ['#F7A8C4', '#EC78A5', '#FFD36E', '#B79CF0', '#9FDDC8'][i % 5], animationDelay: `${(i % 7) * 0.15}s` }} />
            ))}
          </div>
        )}
        <div className="max-w-[300px] mx-auto w-full">
          <Cat mood={sc.pct >= 60 ? 'happy' : 'study'} hat={sc.pct >= 80} say={sc.pct >= 60 ? 'Miau! Bravo!' : 'Hai încă o dată ♡'} />
        </div>
        <div>
          <span className="chip">{session.label}</span>
          <h1 className="mt-3 text-[clamp(2rem,5vw,3rem)] font-semibold leading-tight">{sc.correct} din {sc.total} corecte</h1>
          <p className="mt-2 text-ink-soft text-[17px]">{message(sc.pct)}</p>
          <div className="mt-5 grid grid-cols-3 gap-3">
            <div className="rounded-[20px] bg-blush/60 p-3 text-center">
              <Ring pct={sc.pct} size={64} stroke={7}><span className="font-display font-bold">{sc.pct}%</span></Ring>
              <div className="text-xs font-bold text-ink-soft mt-1">scor</div>
            </div>
            <div className="rounded-[20px] bg-bad-soft p-3 text-center flex flex-col justify-center">
              <div className="font-display text-3xl font-semibold text-[#C24764]">{sc.wrong}</div>
              <div className="text-xs font-bold text-ink-soft">greșite{skipped ? ` · ${skipped} sărite` : ''}</div>
            </div>
            <div className="rounded-[20px] bg-[#FFF5F9] p-3 text-center flex flex-col justify-center">
              <div className="font-display text-xl font-semibold">{fmtDuration(duration)}</div>
              <div className="text-xs font-bold text-ink-soft">timp</div>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {wrongItems.length > 0 && (
              <button className="btn btn-primary" onClick={() => nav.start({ subjectId: session.subjectId, mode: 'review', label: 'Repet greșelile', ids: wrongItems.map(i => i.qid) })}>
                <Glyph name="redo" size={18} />Repetă greșelile
              </button>
            )}
            <button className={`btn ${wrongItems.length ? 'btn-soft' : 'btn-primary'}`} onClick={() => nav.start({ subjectId: session.subjectId, mode: 'random', label: 'Amestec aleator' })}>
              <Glyph name="shuffle" size={18} />Încă o sesiune
            </button>
            <button className="btn btn-ghost" onClick={() => nav.go('acasa')}>Acasă</button>
          </div>
        </div>
      </section>

      {goalDone && (
        <section className="card mt-5 p-5 flex items-center gap-4">
          <div className="w-28 shrink-0"><Cat mood="sleep" /></div>
          <div>
            <h2 className="text-xl font-semibold">Obiectivul de azi e atins!</h2>
            <p className="text-ink-soft">Ai rezolvat {daily.count} întrebări azi. PâsPâs trage un pui de somn. Poți continua oricând, dar și odihna e parte din învățare.</p>
          </div>
        </section>
      )}

      {wrongItems.length > 0 && (
        <section className="mt-8">
          <h2 className="text-2xl font-semibold">De recitit</h2>
          <ul className="mt-3 grid gap-3">
            {wrongItems.map(it => {
              const q = QUESTION_BY_ID[it.qid]
              const isOpen = open === q.id
              return (
                <li key={q.id} className="card">
                  <button className="w-full text-left p-4 sm:p-5 flex gap-3 items-start" onClick={() => setOpen(isOpen ? null : q.id)} aria-expanded={isOpen}>
                    <span className="mt-0.5 grid place-items-center w-7 h-7 rounded-full bg-bad text-white shrink-0"><Glyph name="x" size={14} /></span>
                    <span className="flex-1">
                      <span className="block text-xs font-bold text-ink-soft">Tema {q.topic}</span>
                      <span className="block font-semibold leading-snug mt-0.5">{q.text}</span>
                    </span>
                    <Glyph name="next" className={`shrink-0 mt-1 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
                  </button>
                  {isOpen && (
                    <div className="px-4 sm:px-5 pb-5 -mt-1 screen-in">
                      {it.selected !== null && <p className="text-sm"><span className="font-bold text-[#C24764]">Ai ales:</span> {q.options[it.order[it.selected]]}</p>}
                      <p className="text-sm mt-1"><span className="font-bold text-[#2F8C6B]">Corect:</span> {q.options[q.correct]}</p>
                      <p className="text-sm mt-2 text-ink-soft leading-relaxed">{q.explanation}</p>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      )}

      <section className="mt-8">
        <h2 className="text-2xl font-semibold">Performanța pe materii</h2>
        <div className="mt-3 grid sm:grid-cols-2 gap-3">
          {SUBJECTS.filter(s => !s.comingSoon).map(s => {
            const ids = questionsFor(s.id).map(q => q.id)
            const m = mastery(p, ids)
            const seen = ids.filter(id => p.answers[id])
            const acc = seen.length ? Math.round((seen.filter(id => p.answers[id].correct).length / seen.length) * 100) : 0
            return (
              <div key={s.id} className="card p-4 sm:p-5">
                <div className="font-display font-semibold">{s.name}</div>
                <div className="mt-2 flex justify-between text-sm font-bold text-ink-soft"><span>Stăpânit</span><span className="text-rose">{m.pct}%</span></div>
                <Bar pct={m.pct} />
                <div className="mt-2 text-xs text-ink-soft">{m.seen}/{m.total} văzute · acuratețe {acc}%</div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
