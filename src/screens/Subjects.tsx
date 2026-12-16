import type { Nav } from '../App'
import SubjectCard from '../components/SubjectCard'
import { SUBJECTS } from '../data/subjects'
import { Footer } from './Home'

export default function Subjects({ nav }: { nav: Nav }) {
  const ready = SUBJECTS.filter(s => !s.comingSoon)
  const soon = SUBJECTS.filter(s => s.comingSoon)
  return (
    <div className="screen-in max-w-6xl mx-auto px-4 sm:px-6 pt-6">
      <h1 className="text-[clamp(2rem,5vw,3rem)] font-semibold leading-tight">Materii de examen</h1>
      <p className="text-ink-soft mt-2 max-w-xl">Alege o materie și exersează pe module sau amestecat. Materiile marcate „În curând” primesc întrebări pe măsură ce adaugi tematica.</p>

      <h2 className="mt-8 text-xl font-semibold">Disponibile acum</h2>
      <div className="mt-3 grid sm:grid-cols-2 lg:grid-cols-3 gap-4 stagger">
        {ready.map(s => <SubjectCard key={s.id} subject={s} nav={nav} />)}
      </div>

      <h2 className="mt-10 text-xl font-semibold">În curând</h2>
      <div className="mt-3 grid sm:grid-cols-2 lg:grid-cols-3 gap-4 stagger">
        {soon.map(s => <SubjectCard key={s.id} subject={s} nav={nav} />)}
      </div>
      <Footer />
    </div>
  )
}
