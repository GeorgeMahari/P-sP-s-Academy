import { QUESTIONS, SUBJECTS, questionsFor } from '../data/subjects'
import { dailyFor, update, type ProgressState } from './progress'

export interface Achievement {
  id: string
  title: string
  description: string
  emojiless: 'paw' | 'star' | 'heart' | 'flame' | 'crown' | 'book' | 'moon' | 'medal'
  test: (p: ProgressState) => boolean
}

const correctTotal = (p: ProgressState) => Object.values(p.answers).filter(a => a.correct).length

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first', title: 'Prima lăbuță', description: 'Răspunde la prima întrebare.', emojiless: 'paw', test: p => Object.keys(p.answers).length >= 1 },
  { id: 'ten', title: 'Zece pe zece', description: '10 răspunsuri corecte în total.', emojiless: 'star', test: p => correctTotal(p) >= 10 },
  { id: 'fifty', title: 'Pisică învățată', description: '50 de răspunsuri corecte în total.', emojiless: 'book', test: p => correctTotal(p) >= 50 },
  { id: 'hundred', title: 'Comisar PâsPâs', description: '100 de răspunsuri corecte în total.', emojiless: 'crown', test: p => correctTotal(p) >= 100 },
  { id: 'perfect', title: 'Sesiune perfectă', description: '100% la o sesiune de cel puțin 5 întrebări.', emojiless: 'medal', test: p => p.sessions.some(s => s.total >= 5 && s.correct === s.total) },
  { id: 'streak3', title: 'Trei zile la rând', description: 'Învață 3 zile consecutiv.', emojiless: 'flame', test: p => p.streak.best >= 3 },
  { id: 'streak7', title: 'O săptămână pufoasă', description: 'Învață 7 zile consecutiv.', emojiless: 'flame', test: p => p.streak.best >= 7 },
  { id: 'goal', title: 'Obiectiv atins', description: 'Atinge obiectivul zilnic.', emojiless: 'heart', test: p => { const d = dailyFor(p); return d.count >= d.goal } },
  {
    id: 'module', title: 'Modul stăpânit', description: 'Răspunde corect la toate întrebările unui modul.', emojiless: 'star',
    test: p => SUBJECTS.some(s => s.modules.some(m => { const qs = questionsFor(s.id, m.id); return qs.length > 0 && qs.every(q => p.answers[q.id]?.correct) })),
  },
  {
    id: 'subject', title: 'Materie completă', description: 'Stăpânește toate întrebările unei materii.', emojiless: 'crown',
    test: p => SUBJECTS.some(s => { const qs = questionsFor(s.id); return qs.length > 0 && qs.every(q => p.answers[q.id]?.correct) }),
  },
  { id: 'night', title: 'Bufnița nopții', description: 'Termină o sesiune după ora 22:00.', emojiless: 'moon', test: p => p.sessions.some(s => new Date(s.date).getHours() >= 22) },
  { id: 'all', title: 'Toate întrebările văzute', description: 'Răspunde măcar o dată la fiecare întrebare.', emojiless: 'book', test: p => QUESTIONS.every(q => p.answers[q.id]) },
]

/** Unlocks newly earned achievements; returns the newly unlocked ones. */
export function checkAchievements(p: ProgressState): Achievement[] {
  const fresh = ACHIEVEMENTS.filter(a => !p.achievements[a.id] && a.test(p))
  if (fresh.length) {
    const now = Date.now()
    update(s => ({ ...s, achievements: { ...s.achievements, ...Object.fromEntries(fresh.map(a => [a.id, now])) } }))
  }
  return fresh
}
