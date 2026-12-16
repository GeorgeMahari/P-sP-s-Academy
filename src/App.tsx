import { useCallback, useEffect, useState } from 'react'
import Cat from './components/Cat'
import { Glyph, type GlyphName } from './components/ui'
import { subjectById } from './data/subjects'
import { checkAchievements, type Achievement } from './lib/achievements'
import { getProgress, recordSession } from './lib/progress'
import { createSession, loadActive, pickQuestions, saveActive, scoreSession, type QuizMode, type QuizSession } from './lib/quiz'
import Home from './screens/Home'
import Subjects from './screens/Subjects'
import SubjectDetail from './screens/SubjectDetail'
import Quiz from './screens/Quiz'
import Results from './screens/Results'
import Progress from './screens/Progress'
import Auth from './screens/Auth'
import Profile from './screens/Profile'
import { cloudEnabled, useCloud } from './lib/cloud'
import { useProgress } from './lib/progress'

const ACCOUNT_ROUTES = ['profil', 'autentificare', 'cont']

export interface StartOpts { subjectId: string; mode: QuizMode; moduleId?: string; label: string; ids?: string[] }
export interface Nav {
  go: (hash: string) => void
  start: (o: StartOpts) => void
  resume: () => void
  active: QuizSession | null
}

const readHash = () => decodeURIComponent(location.hash.replace(/^#/, '')) || 'acasa'

export default function App() {
  const [route, setRoute] = useState(readHash)
  const [session, setSession] = useState<QuizSession | null>(loadActive)
  const [inQuiz, setInQuiz] = useState(false)
  const [result, setResult] = useState<QuizSession | null>(null)
  const [toast, setToast] = useState<Achievement[]>([])

  useEffect(() => {
    const on = () => { setRoute(readHash()); setInQuiz(false); setResult(null); window.scrollTo({ top: 0 }) }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])

  useEffect(() => { saveActive(session && !session.finished ? session : null) }, [session])

  // Pagina de cont potrivită stării: după login → Profil; fără cont → Autentificare; linkul de resetare → Profil.
  const { user, ready, recovery } = useCloud()
  useEffect(() => {
    if (!cloudEnabled || !ready) return
    const want = user ? 'profil' : 'autentificare'
    if ((ACCOUNT_ROUTES.includes(route) && route !== want) || (recovery && route !== 'profil')) location.replace(`#${want}`)
  }, [route, user, ready, recovery])

  const go = useCallback((h: string) => {
    setInQuiz(false); setResult(null)
    if (readHash() === h) window.scrollTo({ top: 0, behavior: 'smooth' })
    else location.hash = h
  }, [])

  const start = useCallback((o: StartOpts) => {
    const ids = o.ids ?? pickQuestions(getProgress(), o.subjectId, o.mode, o.moduleId)
    if (!ids.length) return
    setSession(createSession(o.subjectId, ids, o.label, o.moduleId))
    setResult(null); setInQuiz(true)
    window.scrollTo({ top: 0 })
  }, [])

  const finish = (s: QuizSession) => {
    const sc = scoreSession(s)
    recordSession({
      id: s.id, subjectId: s.subjectId, moduleId: s.moduleId, label: s.label, date: Date.now(),
      total: sc.total, correct: sc.correct, durationSec: Math.round((Date.now() - s.startedAt) / 1000), wrongIds: sc.wrongIds,
    })
    const fresh = checkAchievements(getProgress())
    if (fresh.length) setToast(fresh)
    setSession(null); setInQuiz(false); setResult({ ...s, finished: true })
    window.scrollTo({ top: 0 })
  }

  useEffect(() => { if (toast.length) { const t = setTimeout(() => setToast([]), 4200); return () => clearTimeout(t) } }, [toast])

  const nav: Nav = { go, start, resume: () => session && setInQuiz(true), active: session }

  let screen
  if (inQuiz && session) screen = <Quiz key={session.id} session={session} onChange={setSession} onExit={() => setInQuiz(false)} onFinish={finish} onAnswer={() => { const f = checkAchievements(getProgress()); if (f.length) setToast(f) }} />
  else if (result) screen = <Results session={result} nav={nav} />
  else if (route === 'materii') screen = <Subjects nav={nav} />
  else if (route === 'progres') screen = <Progress nav={nav} />
  else if (ACCOUNT_ROUTES.includes(route) && cloudEnabled) screen = !ready
    ? <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6"><div className="card p-6 text-ink-soft" aria-busy="true">Se încarcă…</div></div>
    : user ? <Profile user={user} nav={nav} /> : <Auth />
  else if (route.startsWith('materie-') && subjectById(route.slice(8))) screen = <SubjectDetail subject={subjectById(route.slice(8))!} nav={nav} />
  else screen = <Home nav={nav} />

  const tab = inQuiz || result ? '' : route.startsWith('materie') ? 'materii' : route
  const showBgCat = !inQuiz && !result && route !== 'acasa' && route !== ''

  return (
    <div className="relative min-h-dvh overflow-x-clip">
      <div className="bg-dots" aria-hidden>
        {[[8, 18, 10], [82, 12, 6], [64, 72, 12], [14, 80, 7], [92, 48, 9], [40, 34, 5]].map(([l, t, s], i) => (
          <span key={i} style={{ left: `${l}%`, top: `${t}%`, width: s, height: s, animationDelay: `${i * 1.7}s` }} />
        ))}
      </div>

      <Header tab={tab} go={go} hidden={inQuiz} />

      {showBgCat && (
        <div className="fixed z-1 bottom-19.5 md:bottom-4 -right-6 md:right-4 w-37.5 sm:w-47.5 md:w-65 opacity-95">
          <Cat playful hat={route === 'progres'} />
        </div>
      )}

      <main className="relative z-2 pb-28 md:pb-12">{screen}</main>

      {!inQuiz && <TabBar tab={tab} go={go} />}

      {toast.length > 0 && (
        <div className="toast fixed z-50 left-1/2 -translate-x-1/2 bottom-24 md:bottom-8 w-[min(92vw,420px)]" role="status">
          {toast.map(a => (
            <div key={a.id} className="card flex items-center gap-3 p-4 mb-2 bg-white!">
              <span className="grid place-items-center w-11 h-11 rounded-2xl bg-blush text-rose"><Glyph name={a.emojiless} size={24} /></span>
              <div><div className="text-xs font-bold text-rose">Realizare deblocată!</div><div className="font-display font-semibold">{a.title}</div></div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const TABS: { id: string; label: string; icon: GlyphName }[] = [
  { id: 'acasa', label: 'Acasă', icon: 'home' },
  { id: 'materii', label: 'Materii', icon: 'book' },
  { id: 'progres', label: 'Progres', icon: 'trophy' },
]

function Header({ tab, go, hidden }: { tab: string; go: (h: string) => void; hidden: boolean }) {
  if (hidden) return null
  return (
    <header className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-4 flex items-center gap-6">
      <button onClick={() => go('acasa')} className="flex items-center gap-2 font-display text-xl font-semibold" aria-label="PâsPâs Academy — acasă">
        <span className="w-10 h-10 rounded-2xl bg-white shadow-(--shadow-soft) grid place-items-center text-rose"><Glyph name="paw" size={22} /></span>
        <span>PâsPâs <span className="text-rose">Academy</span></span>
      </button>
      <nav className="hidden md:flex gap-1 ml-auto bg-white/70 rounded-full p-1 shadow-(--shadow-soft)" aria-label="Navigare principală">
        {TABS.map(t => (
          <button key={t.id} onClick={() => go(t.id)} aria-current={tab === t.id ? 'page' : undefined}
            className={`flex items-center gap-2 px-4 h-10 rounded-full font-display font-medium transition-colors ${tab === t.id ? 'bg-linear-to-br from-pink to-rose text-white' : 'hover:bg-blush'}`}>
            <Glyph name={t.icon} size={18} />{t.label}
          </button>
        ))}
      </nav>
      {cloudEnabled && <AccountButton active={ACCOUNT_ROUTES.includes(tab)} go={go} />}
    </header>
  )
}

function AccountButton({ active, go }: { active: boolean; go: (h: string) => void }) {
  const { user } = useCloud()
  const { name } = useProgress()
  const initial = (name || user?.email || '').trim().charAt(0).toUpperCase()
  return (
    <button onClick={() => go(user ? 'profil' : 'autentificare')} aria-current={active ? 'page' : undefined}
      aria-label={user ? `Profilul meu (${user.email})` : 'Intră în cont'}
      className={`ml-auto md:ml-0 flex items-center gap-2 h-11 min-w-11 rounded-full font-display font-medium shadow-(--shadow-soft) transition-colors ${user ? 'pl-1 pr-1 sm:pr-4' : 'px-3'} ${active ? 'bg-linear-to-br from-pink to-rose text-white' : 'bg-white/80 hover:bg-blush'}`}>
      {user
        ? <span className={`grid place-items-center w-9 h-9 rounded-full font-bold ${active ? 'bg-white/25' : 'bg-linear-to-br from-pink to-rose text-white'}`} aria-hidden>{initial}</span>
        : <Glyph name="user" size={20} />}
      <span className="hidden sm:inline">{user ? (name || 'Profil') : 'Intră în cont'}</span>
    </button>
  )
}

function TabBar({ tab, go }: { tab: string; go: (h: string) => void }) {
  return (
    <nav className="md:hidden fixed z-20 bottom-3 left-3 right-3 bg-white/90 backdrop-blur rounded-[26px] shadow-(--shadow-pop) flex p-1.5 pb-[max(6px,env(safe-area-inset-bottom))]" aria-label="Navigare">
      {TABS.map(t => (
        <button key={t.id} onClick={() => go(t.id)} aria-current={tab === t.id ? 'page' : undefined}
          className={`flex-1 flex flex-col items-center gap-0.5 py-2 rounded-[20px] text-xs font-bold transition-colors ${tab === t.id ? 'bg-blush text-rose' : 'text-ink-soft'}`}>
          <Glyph name={t.icon} size={22} />{t.label}
        </button>
      ))}
    </nav>
  )
}
