import { useEffect, useMemo, useState } from 'react'
import Cat, { type CatMood } from '../components/Cat'
import { Bar, Glyph } from '../components/ui'
import { QUESTION_BY_ID, subjectById } from '../data/subjects'
import { recordAnswer } from '../lib/progress'
import { isCorrect, type QuizSession } from '../lib/quiz'

const PRAISE = ['Bravo! ♡', 'Exact așa!', 'Perfect, miau!', 'Ești pe val!', 'Super!', 'Corect!']
const COMFORT = ['Nu-i nimic, învățăm!', 'Hmm… mai citim o dată?', 'Aproape!', 'Data viitoare iese!']
const KEYS = ['A', 'B', 'C', 'D', 'E']
const pick = (a: string[]) => a[Math.floor(Math.random() * a.length)]

interface Props {
  session: QuizSession
  onChange: (s: QuizSession) => void
  onExit: () => void
  onFinish: (s: QuizSession) => void
  onAnswer: () => void
}

export default function Quiz({ session, onChange, onExit, onFinish, onAnswer }: Props) {
  const { items, index } = session
  const item = items[index]
  const q = QUESTION_BY_ID[item.qid]
  const subject = subjectById(session.subjectId)!
  const [say, setSay] = useState<string | null>(null)
  const [mood, setMood] = useState<CatMood>('study')
  const [elapsed, setElapsed] = useState(() => Math.round((Date.now() - session.startedAt) / 1000))
  const answeredCount = items.filter(i => i.submitted).length
  const isLast = index === items.length - 1
  const allDone = answeredCount === items.length

  useEffect(() => { const t = setInterval(() => setElapsed(Math.round((Date.now() - session.startedAt) / 1000)), 1000); return () => clearInterval(t) }, [session.startedAt])

  // cat reaction follows the state of the displayed question
  useEffect(() => {
    if (!item.submitted) { setMood('study'); setSay(null); return }
    setMood(isCorrect(item) ? 'happy' : 'confused')
  }, [index, item.submitted]) // eslint-disable-line react-hooks/exhaustive-deps

  const setItem = (patch: Partial<typeof item>) =>
    onChange({ ...session, items: items.map((it, i) => (i === index ? { ...it, ...patch } : it)) })

  const select = (pos: number) => { if (!item.submitted) setItem({ selected: pos }) }

  const submit = () => {
    if (item.selected === null || item.submitted) return
    const ok = item.order[item.selected] === q.correct
    recordAnswer(q.id, ok)
    setItem({ submitted: true })
    setMood(ok ? 'happy' : 'confused')
    setSay(ok ? pick(PRAISE) : pick(COMFORT))
    onAnswer()
  }

  const goTo = (i: number) => { if (i >= 0 && i < items.length) { onChange({ ...session, index: i }); window.scrollTo({ top: 0, behavior: 'smooth' }) } }
  const next = () => {
    if (!isLast) return goTo(index + 1)
    const firstOpen = items.findIndex(i => !i.submitted)
    if (firstOpen >= 0) goTo(firstOpen)
    else onFinish(session)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return
      const n = Number(e.key)
      if (n >= 1 && n <= q.options.length) select(n - 1)
      else if (e.key === 'Enter') { e.preventDefault(); item.submitted ? next() : submit() }
      else if (e.key === 'ArrowLeft') goTo(index - 1)
      else if (e.key === 'ArrowRight' && item.submitted) next()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  const mmss = useMemo(() => `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, '0')}`, [elapsed])
  const correctOrigIdx = q.correct

  return (
    <div className="screen-in max-w-6xl mx-auto px-4 sm:px-6 pt-4">
      {/* top bar */}
      <div className="flex items-center gap-3">
        <button className="btn btn-soft !min-h-11 !px-3" onClick={onExit} aria-label="Ieși din quiz (progresul se păstrează)"><Glyph name="x" /></button>
        <div className="flex-1">
          <div className="flex justify-between text-sm font-bold">
            <span className="truncate pr-2">{session.label}</span>
            <span className="text-rose shrink-0 flex items-center gap-1"><Glyph name="clock" size={16} />{mmss}</span>
          </div>
          <div className="mt-1.5"><Bar pct={Math.round((answeredCount / items.length) * 100)} label="Progres sesiune" /></div>
        </div>
      </div>

      <div className="mt-5 grid lg:grid-cols-[300px_1fr] gap-5 items-start">
        {/* cat companion */}
        <aside className="card p-4 hidden lg:block sticky top-4">
          <Cat mood={mood} say={say} hat={mood === 'happy'} />
          <div className="text-center text-sm text-ink-soft mt-1">
            {item.submitted ? (isCorrect(item) ? 'PâsPâs se bucură cu tine!' : 'PâsPâs îți ține pumnii.') : 'PâsPâs citește cu tine…'}
          </div>
        </aside>

        <section className="card p-5 sm:p-7 relative" aria-live="polite">
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip">Întrebarea {index + 1} / {items.length}</span>
                <span className="text-xs font-bold text-ink-soft">{subject.short}</span>
              </div>
              <p className="mt-2 text-xs font-bold text-ink-soft">Tema {q.topic}</p>
            </div>
            <div className="lg:hidden w-[118px] -my-2 -mr-2 shrink-0">
              <Cat mood={mood} say={say} />
            </div>
          </div>
          <h2 className="mt-2 text-[clamp(1.2rem,2.6vw,1.6rem)] font-semibold leading-snug">{q.text}</h2>

          <div className="mt-5 grid gap-2.5" role="radiogroup" aria-label="Variante de răspuns">
            {item.order.map((orig, pos) => {
              const chosen = item.selected === pos
              let cls = ''
              if (item.submitted) {
                if (orig === correctOrigIdx) cls = 'ok'
                else if (chosen) cls = 'bad'
              } else if (chosen) cls = 'sel'
              return (
                <button key={pos} role="radio" aria-checked={chosen} disabled={item.submitted} onClick={() => select(pos)} className={`answer ${cls}`}>
                  <span className="key">{item.submitted && orig === correctOrigIdx ? <Glyph name="check" size={16} /> : item.submitted && chosen ? <Glyph name="x" size={16} /> : KEYS[pos]}</span>
                  <span className="pt-0.5 leading-snug">{q.options[orig]}</span>
                </button>
              )
            })}
          </div>

          {item.submitted && (
            <div className={`mt-5 rounded-[22px] p-4 sm:p-5 screen-in ${isCorrect(item) ? 'bg-ok-soft' : 'bg-bad-soft'}`}>
              <div className={`font-display font-semibold text-lg flex items-center gap-2 ${isCorrect(item) ? 'text-[#2F8C6B]' : 'text-[#C24764]'}`}>
                <Glyph name={isCorrect(item) ? 'check' : 'x'} />
                {isCorrect(item) ? 'Răspuns corect!' : `Răspunsul corect: ${KEYS[item.order.indexOf(correctOrigIdx)]}`}
              </div>
              <p className="mt-1.5 leading-relaxed">{q.explanation}</p>
            </div>
          )}

          <div className="mt-6 flex items-center gap-2">
            <button className="btn btn-soft !px-4" onClick={() => goTo(index - 1)} disabled={index === 0} aria-label="Întrebarea anterioară"><Glyph name="prev" /></button>
            <div className="flex-1" />
            {!item.submitted ? (
              <button className="btn btn-primary min-w-[150px]" onClick={submit} disabled={item.selected === null}>Verifică</button>
            ) : (
              <button className="btn btn-primary min-w-[150px]" onClick={next}>
                {isLast && allDone ? 'Vezi rezultatele' : isLast ? 'La neterminate' : 'Următoarea'} <Glyph name="next" />
              </button>
            )}
          </div>

          {/* question navigator for reviewing */}
          <div className="mt-6 flex flex-wrap gap-1.5" aria-label="Navigare întrebări">
            {items.map((it, i) => (
              <button key={it.qid} onClick={() => goTo(i)} aria-label={`Întrebarea ${i + 1}`} aria-current={i === index ? 'step' : undefined}
                className={`w-8 h-8 rounded-full text-xs font-bold transition-transform hover:scale-110 ${i === index ? 'ring-2 ring-rose ring-offset-2' : ''} ${
                  !it.submitted ? 'bg-blush text-rose' : isCorrect(it) ? 'bg-ok text-white' : 'bg-bad text-white'}`}>
                {i + 1}
              </button>
            ))}
          </div>
          <p className="mt-4 text-xs text-ink-soft hidden sm:block">Taste rapide: 1–4 alegi varianta, Enter verifici / mergi mai departe, ← înapoi.</p>
          {!allDone && answeredCount > 0 && (
            <button className="mt-3 text-sm font-bold text-rose hover:underline" onClick={() => onFinish(session)}>Termină acum și vezi rezultatele</button>
          )}
        </section>
      </div>
    </div>
  )
}
