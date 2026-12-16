import { QUESTION_BY_ID, questionsFor } from '../data/subjects'
import type { ProgressState } from './progress'

export type QuizMode = 'module' | 'subject' | 'random' | 'review' | 'new'

export interface QuizItem {
  qid: string
  /** order[i] = original option index displayed at position i */
  order: number[]
  selected: number | null // displayed position
  submitted: boolean
}

export interface QuizSession {
  id: string
  subjectId: string
  moduleId?: string
  label: string
  items: QuizItem[]
  index: number
  startedAt: number
  finished: boolean
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function pickQuestions(p: ProgressState, subjectId: string, mode: QuizMode, moduleId?: string, size = 10): string[] {
  const pool = questionsFor(subjectId, moduleId)
  switch (mode) {
    case 'module':
    case 'subject':
      return pool.map(q => q.id)
    case 'random':
      return shuffle(pool).slice(0, size).map(q => q.id)
    case 'review':
      return shuffle(pool.filter(q => p.answers[q.id] && !p.answers[q.id].correct)).slice(0, size).map(q => q.id)
    case 'new': {
      const unseen = pool.filter(q => !p.answers[q.id])
      return (unseen.length ? unseen : pool).slice(0, size).map(q => q.id)
    }
  }
}

export function createSession(subjectId: string, ids: string[], label: string, moduleId?: string): QuizSession {
  return {
    id: `s${Date.now()}`,
    subjectId,
    moduleId,
    label,
    items: ids.map(qid => ({
      qid,
      order: shuffle(QUESTION_BY_ID[qid].options.map((_, i) => i)),
      selected: null,
      submitted: false,
    })),
    index: 0,
    startedAt: Date.now(),
    finished: false,
  }
}

export const isCorrect = (it: QuizItem) =>
  it.selected !== null && it.order[it.selected] === QUESTION_BY_ID[it.qid].correct

export function scoreSession(s: QuizSession) {
  const answered = s.items.filter(i => i.submitted)
  const correct = answered.filter(isCorrect).length
  return {
    total: s.items.length,
    answered: answered.length,
    correct,
    wrong: answered.length - correct,
    pct: s.items.length ? Math.round((correct / s.items.length) * 100) : 0,
    wrongIds: answered.filter(i => !isCorrect(i)).map(i => i.qid),
  }
}

/** Mastery for a set of question ids: share answered correctly at last attempt. */
export function mastery(p: ProgressState, ids: string[]) {
  const seen = ids.filter(id => p.answers[id]).length
  const mastered = ids.filter(id => p.answers[id]?.correct).length
  return { seen, mastered, total: ids.length, pct: ids.length ? Math.round((mastered / ids.length) * 100) : 0 }
}

export const fmtDuration = (sec: number) => {
  const m = Math.floor(sec / 60), s = sec % 60
  return m ? `${m} min ${s} s` : `${s} s`
}

const SESSION_KEY = 'pufi-active-session'
export function saveActive(s: QuizSession | null) {
  try { s ? localStorage.setItem(SESSION_KEY, JSON.stringify(s)) : localStorage.removeItem(SESSION_KEY) } catch { /* ignore */ }
}
export function loadActive(): QuizSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const s = JSON.parse(raw) as QuizSession
    return s.items.every(i => QUESTION_BY_ID[i.qid]) ? s : null
  } catch { return null }
}
