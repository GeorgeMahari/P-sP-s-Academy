import { useSyncExternalStore } from 'react'

export interface AnswerRecord { correct: boolean; attempts: number; correctCount: number; lastAt: number }
export interface SessionRecord {
  id: string
  subjectId: string
  moduleId?: string
  label: string
  date: number
  total: number
  correct: number
  durationSec: number
  wrongIds: string[]
}
export interface ProgressState {
  version: 1
  name: string
  answers: Record<string, AnswerRecord>
  sessions: SessionRecord[]
  streak: { lastDay: string; count: number; best: number }
  daily: { day: string; count: number; goal: number }
  achievements: Record<string, number>
}

const KEY = 'pufi-progress-v1'
export const todayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

const fresh = (): ProgressState => ({
  version: 1,
  name: '',
  answers: {},
  sessions: [],
  streak: { lastDay: '', count: 0, best: 0 },
  daily: { day: todayKey(), count: 0, goal: 10 },
  achievements: {},
})

function load(): ProgressState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...fresh(), ...JSON.parse(raw) }
  } catch { /* storage unavailable */ }
  return fresh()
}

let state = load()
const listeners = new Set<() => void>()

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* ignore */ }
  listeners.forEach(l => l())
}

export function update(fn: (s: ProgressState) => ProgressState) {
  state = fn(state)
  save()
}

export function useProgress(): ProgressState {
  return useSyncExternalStore(
    cb => { listeners.add(cb); return () => listeners.delete(cb) },
    () => state,
  )
}

export const getProgress = () => state

/** Normalise the daily counter for today (resets at midnight). */
export function dailyFor(s: ProgressState) {
  return s.daily.day === todayKey() ? s.daily : { ...s.daily, day: todayKey(), count: 0 }
}

/** Current streak, broken if the last study day was before yesterday. */
export function streakFor(s: ProgressState) {
  const y = new Date(); y.setDate(y.getDate() - 1)
  const alive = s.streak.lastDay === todayKey() || s.streak.lastDay === todayKey(y)
  return alive ? s.streak.count : 0
}

export function recordAnswer(qid: string, correct: boolean) {
  update(s => {
    const prev = s.answers[qid]
    const today = todayKey()
    const y = new Date(); y.setDate(y.getDate() - 1)
    let streak = s.streak
    if (s.streak.lastDay !== today) {
      const count = s.streak.lastDay === todayKey(y) ? s.streak.count + 1 : 1
      streak = { lastDay: today, count, best: Math.max(s.streak.best, count) }
    }
    const daily = dailyFor(s)
    return {
      ...s,
      streak,
      daily: { ...daily, count: daily.count + 1 },
      answers: {
        ...s.answers,
        [qid]: {
          correct,
          attempts: (prev?.attempts ?? 0) + 1,
          correctCount: (prev?.correctCount ?? 0) + (correct ? 1 : 0),
          lastAt: Date.now(),
        },
      },
    }
  })
}

export function recordSession(rec: SessionRecord) {
  update(s => ({ ...s, sessions: [rec, ...s.sessions].slice(0, 60) }))
}

export function setGoal(goal: number) {
  update(s => ({ ...s, daily: { ...dailyFor(s), goal } }))
}

export function setName(name: string) {
  update(s => ({ ...s, name }))
}

export function resetProgress() {
  state = fresh()
  save()
}
