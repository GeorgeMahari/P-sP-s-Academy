import type { Nav } from '../App'
import SubjectIcon from '../components/SubjectIcon'
import { Bar, Glyph, Ring, type GlyphName } from '../components/ui'
import type { Subject } from '../data/types'
import { questionsFor } from '../data/subjects'
import { useProgress } from '../lib/progress'
import { mastery, type QuizMode } from '../lib/quiz'
import { Footer } from './Home'

export default function SubjectDetail({ subject, nav }: { subject: Subject; nav: Nav }) {
  const p = useProgress()
  const qs = questionsFor(subject.id)
  const m = mastery(p, qs.map(q => q.id))
  const wrong = qs.filter(q => p.answers[q.id] && !p.answers[q.id].correct).length
  const unseen = qs.filter(q => !p.answers[q.id]).length

  const quick: { mode: QuizMode; icon: GlyphName; title: string; sub: string; disabled?: boolean }[] = [
    { mode: 'new', icon: 'sparkle', title: 'Întrebări noi', sub: unseen ? `10 din ${unseen} nevăzute` : 'ai văzut tot, reluăm' },
    { mode: 'random', icon: 'shuffle', title: 'Amestec aleator', sub: '10 întrebări din toată materia' },
    { mode: 'review', icon: 'redo', title: 'Repetă greșelile', sub: wrong ? `${Math.min(10, wrong)} din ${wrong} greșite` : 'nicio greșeală, bravo!', disabled: !wrong },
    { mode: 'subject', icon: 'book', title: 'Toată materia', sub: `${qs.length} întrebări, ca la examen` },
  ]

  return (
    <div className="screen-in max-w-6xl mx-auto px-4 sm:px-6 pt-6">
      <button className="btn btn-ghost min-h-10! px-3! text-sm" onClick={() => nav.go('materii')}><Glyph name="back" size={18} />Materii</button>

      <header className="card mt-4 p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center gap-5">
        <SubjectIcon icon={subject.icon} tint={subject.tint} size={80} />
        <div className="flex-1">
          <h1 className="text-[clamp(1.6rem,4vw,2.4rem)] font-semibold leading-tight">{subject.name}</h1>
          <p className="text-ink-soft mt-1">{subject.description}</p>
          {subject.source && <p className="text-xs text-ink-soft mt-2">{subject.source}</p>}
        </div>
        <Ring pct={m.pct} size={92} stroke={10}>
          <div><div className="font-display font-bold text-xl leading-none">{m.pct}%</div><div className="text-[11px] text-ink-soft font-bold">stăpânit</div></div>
        </Ring>
      </header>

      <div className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-3 stagger">
        {quick.map(q => (
          <button key={q.mode} disabled={q.disabled}
            onClick={() => nav.start({ subjectId: subject.id, mode: q.mode, label: `${subject.short} · ${q.title.toLowerCase()}` })}
            className="card spring p-4 text-left disabled:opacity-50 disabled:pointer-events-none">
            <span className="grid place-items-center w-10 h-10 rounded-2xl bg-blush text-rose"><Glyph name={q.icon} /></span>
            <div className="mt-2 font-display font-semibold">{q.title}</div>
            <div className="text-xs text-ink-soft">{q.sub}</div>
          </button>
        ))}
      </div>

      <h2 className="mt-9 text-2xl font-semibold">Module</h2>
      <ol className="mt-3 grid md:grid-cols-2 gap-3 stagger">
        {subject.modules.map((mod, i) => {
          const mq = questionsFor(subject.id, mod.id)
          const mm = mastery(p, mq.map(q => q.id))
          return (
            <li key={mod.id} className="card p-4 sm:p-5 flex items-center gap-4">
              <span className="font-display text-2xl font-bold text-pink w-8 text-center">{i + 1}</span>
              <div className="flex-1">
                <div className="font-display font-semibold leading-tight">{mod.title}</div>
                <div className="text-xs text-ink-soft mt-0.5">Temele {mod.topics} · {mq.length} întrebări</div>
                <div className="mt-2"><Bar pct={mm.pct} label={`Progres ${mod.title}`} /></div>
              </div>
              <button className="btn btn-soft min-h-11! px-4!" onClick={() => nav.start({ subjectId: subject.id, moduleId: mod.id, mode: 'module', label: `${subject.short} · ${mod.title}` })}
                aria-label={`Începe modulul ${mod.title}`}>
                {mm.pct === 100 ? <Glyph name="check" /> : <Glyph name="next" />}
              </button>
            </li>
          )
        })}
      </ol>
      <Footer />
    </div>
  )
}
