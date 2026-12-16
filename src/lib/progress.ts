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
/** Personalizarea profilului. updatedAt decide, la sincronizare, care versiune (locală sau din cloud) câștigă. */
export interface ProfileSettings {
  color: string     // cheie din AVATAR_COLORS
  icon: string      // 'initial' sau numele unei iconițe
  motto: string
  updatedAt: number
}

export interface ProgressState {
  version: 1
  name: string
  profile: ProfileSettings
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
  profile: { color: 'rose', icon: 'initial', motto: '', updatedAt: 0 },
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
  update(s => ({ ...s, name, profile: { ...s.profile, updatedAt: Date.now() } }))
}

export function setProfile(patch: Partial<Omit<ProfileSettings, 'updatedAt'>>) {
  update(s => ({ ...s, profile: { ...s.profile, ...patch, updatedAt: Date.now() } }))
}

export function resetProgress() {
  state = fresh()
  save()
}

/** Înlocuiește tot progresul (de ex. cu cel adus din cloud). */
export function replaceProgress(next: ProgressState) {
  state = { ...fresh(), ...next }
  save()
}

/** Ascultă orice schimbare de progres (folosit pentru sincronizarea în cloud). */
export function subscribeProgress(cb: () => void) {
  listeners.add(cb)
  return () => { listeners.delete(cb) }
}

/**
 * Unește două versiuni ale progresului (local + cloud) fără să piardă nimic:
 * la fiecare întrebare câștigă răspunsul mai recent, sesiunile și realizările se reunesc,
 * seriile și contorul zilnic iau valoarea cea mai nouă / cea mai mare.
 */
export function mergeProgress(a: ProgressState, b: Partial<ProgressState>): ProgressState {
  const B = { ...fresh(), ...b }
  const answers = { ...a.answers }
  for (const [id, r] of Object.entries(B.answers)) if (!answers[id] || r.lastAt > answers[id].lastAt) answers[id] = r

  const seen = new Set<string>()
  const sessions = [...a.sessions, ...B.sessions]
    .filter(s => !seen.has(s.id) && seen.add(s.id))
    .sort((x, y) => y.date - x.date)
    .slice(0, 60)

  const achievements = { ...a.achievements }
  for (const [id, t] of Object.entries(B.achievements)) achievements[id] = achievements[id] ? Math.min(achievements[id], t) : t

  const later = a.streak.lastDay >= B.streak.lastDay ? a.streak : B.streak
  const streak = { ...later, best: Math.max(a.streak.best, B.streak.best) }

  const daily = a.daily.day === B.daily.day
    ? { ...a.daily, count: Math.max(a.daily.count, B.daily.count) }
    : a.daily.day > B.daily.day ? a.daily : B.daily

  // numele și personalizarea vin împreună din versiunea editată mai recent
  const cloudNewer = B.profile.updatedAt > a.profile.updatedAt
  const name = cloudNewer ? B.name : (a.name || B.name)
  const profile = cloudNewer ? B.profile : a.profile

  return { ...a, name, profile, answers, sessions, streak, daily, achievements }
}
