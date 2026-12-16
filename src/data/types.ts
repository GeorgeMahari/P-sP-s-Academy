export type IconKey =
  | 'testament'
  | 'courthouse'
  | 'gavel'
  | 'scales'
  | 'constitution'
  | 'fingerprint'
  | 'detective'
  | 'stamp'
  | 'whistle'
  | 'shield'

export interface Module {
  id: string
  title: string
  /** Topic numbers from the official exam questionnaire covered by this module */
  topics: string
}

export interface Subject {
  id: string
  name: string
  short: string
  description: string
  icon: IconKey
  /** Card tint */
  tint: string
  modules: Module[]
  source?: string
  comingSoon?: boolean
}

export interface Question {
  id: string
  subjectId: string
  moduleId: string
  /** Topic number + title from the questionnaire */
  topic: string
  text: string
  options: string[]
  /** index of the correct option in `options` */
  correct: number
  explanation: string
}

/** Compact authoring format: [moduleId, topic, text, options, correctIndex, explanation] */
export type QRow = [string, string, string, string[], number, string]

export const buildQuestions = (subjectId: string, prefix: string, rows: QRow[]): Question[] =>
  rows.map(([moduleId, topic, text, options, correct, explanation], i) => ({
    id: `${prefix}-${String(i + 1).padStart(3, '0')}`,
    subjectId,
    moduleId,
    topic,
    text,
    options,
    correct,
    explanation,
  }))
