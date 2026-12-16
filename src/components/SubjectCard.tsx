import type { Nav } from '../App'
import type { Subject } from '../data/types'
import { questionsFor } from '../data/subjects'
import { useProgress } from '../lib/progress'
import { mastery } from '../lib/quiz'
import SubjectIcon from './SubjectIcon'
import { Bar, Glyph } from './ui'

export default function SubjectCard({ subject, nav }: { subject: Subject; nav: Nav }) {
  const p = useProgress()
  const qs = questionsFor(subject.id)
  const m = mastery(p, qs.map(q => q.id))
  const soon = subject.comingSoon

  return (
    <article className={`card p-5 flex flex-col gap-4 ${soon ? 'opacity-75' : 'spring'}`}>
      <div className="flex items-start gap-4">
        <SubjectIcon icon={subject.icon} tint={subject.tint} />
        <div className="flex-1">
          <h3 className="font-display text-lg font-semibold leading-tight">{subject.name}</h3>
          <p className="text-sm text-ink-soft mt-1 leading-snug">{subject.description}</p>
        </div>
      </div>
      {soon ? (
        <div className="mt-auto flex items-center justify-between">
          <span className="chip bg-white/70! text-ink-soft!">În curând</span>
          <span className="text-xs text-ink-soft">întrebările se adaugă</span>
        </div>
      ) : (
        <>
          <div>
            <div className="flex justify-between text-sm font-bold mb-1.5">
              <span className="text-ink-soft">{qs.length} întrebări · {m.seen} văzute</span>
              <span className="text-rose">{m.pct}%</span>
            </div>
            <Bar pct={m.pct} label={`Progres ${subject.name}`} />
          </div>
          <div className="mt-auto flex gap-2">
            <button className="btn btn-primary flex-1" onClick={() => nav.start({ subjectId: subject.id, mode: 'new', label: `${subject.short} · întrebări noi` })}>
              <Glyph name="paw" size={18} />Exersează
            </button>
            <button className="btn btn-soft" onClick={() => nav.go(`materie-${subject.id}`)} aria-label={`Module: ${subject.name}`}>Module</button>
          </div>
        </>
      )}
    </article>
  )
}
