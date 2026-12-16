import type { Question, Subject } from './types'
import { succesiuniQuestions } from './questions/succesiuni'
import { procesualPenalQuestions } from './questions/procesualPenal'
import { dreptPenalQuestions } from './questions/dreptPenal'
import { mediuQuestions } from './questions/mediu'

export const SUBJECTS: Subject[] = [
  {
    id: 'succesiuni',
    name: 'Drept civil — Succesiunile',
    short: 'Succesiuni',
    description: 'Moștenirea legală și testamentară, opțiunea succesorală, pasivul, partajul.',
    icon: 'testament',
    tint: '#FFD6E5',
    source: 'Chestionar Catedra Drept Privat · prof. univ. Igor Trofimov · 65 de teme',
    modules: [
      { id: 'gen', title: 'Noțiuni generale', topics: '1–10' },
      { id: 'subj', title: 'Subiecții și condițiile de a moșteni', topics: '11–14' },
      { id: 'test', title: 'Testamentul', topics: '15–26' },
      { id: 'leg', title: 'Moștenirea legală', topics: '27–34' },
      { id: 'opt', title: 'Opțiunea succesorală', topics: '35–39' },
      { id: 'proc', title: 'Procedura succesorală', topics: '40–43, 48–49' },
      { id: 'pasiv', title: 'Pasivul și răspunderea moștenitorului', topics: '44–47, 50–54' },
      { id: 'partaj', title: 'Petiția de ereditate, partajul, extraneitatea', topics: '55–65' },
    ],
  },
  {
    id: 'procesual-penal',
    name: 'Drept procesual penal — Urmărirea penală',
    short: 'Procesual penal',
    description: 'Sesizarea, începerea și desfășurarea urmăririi penale, judecătorul de instrucție.',
    icon: 'courthouse',
    tint: '#E9DDFF',
    source: 'Chestionar examen DPP, Partea specială I · 60 de teme',
    modules: [
      { id: 'sesiz', title: 'Sesizarea organului de urmărire penală', topics: '1–6' },
      { id: 'const', title: 'Organele de constatare', topics: '7–10' },
      { id: 'incep', title: 'Începerea urmăririi penale', topics: '11–14' },
      { id: 'cond', title: 'Noțiunea și condițiile generale ale UP', topics: '15–28' },
      { id: 'acuz', title: 'Punerea sub învinuire și acuzarea', topics: '29–32' },
      { id: 'solutii', title: 'Soluții, suspendare și reluare', topics: '33–38' },
      { id: 'termin', title: 'Terminarea urmăririi penale', topics: '39–44' },
      { id: 'ji', title: 'Judecătorul de instrucție', topics: '45–60' },
    ],
  },
  {
    id: 'drept-penal',
    name: 'Drept penal — Partea specială',
    short: 'Penal',
    description: 'Infracțiuni contra persoanei, patrimoniului, familiei, sănătății publice și drepturilor cetățenilor.',
    icon: 'gavel',
    tint: '#FFE3D3',
    source: 'Suport de curs „Dreptul penal. Infracțiuni. Partea specială” · 6 prelegeri · 52 de teme',
    modules: [
      { id: 'drepturi', title: 'Drepturile politice, de muncă și alte drepturi constituționale', topics: '1–8' },
      { id: 'sanatate', title: 'Sănătatea publică și conviețuirea socială', topics: '9–18' },
      { id: 'viata', title: 'Viața și sănătatea persoanei', topics: '19–28' },
      { id: 'sexual', title: 'Viața sexuală a persoanei', topics: '29–34' },
      { id: 'patrimoniu', title: 'Patrimoniul', topics: '35–44' },
      { id: 'familie', title: 'Familia și minorii', topics: '45–52' },
    ],
  },
  { id: 'procesual-civil', name: 'Drept procesual civil', short: 'Procesual civil', description: 'Acțiunea civilă, competența, procedura în fața instanței.', icon: 'scales', tint: '#D9F1EA', modules: [], comingSoon: true },
  { id: 'familiei', name: 'Dreptul familiei', short: 'Familie', description: 'Căsătoria, raporturile dintre soți, filiația, ocrotirea copilului.', icon: 'family', tint: '#FFE3EA', modules: [], comingSoon: true },
  {
    id: 'mediului',
    name: 'Dreptul mediului',
    short: 'Mediu',
    description: 'Principii, raportul juridic, răspunderea, regimul apei, solului, aerului, subsolului, florei și faunei, dauna de mediu.',
    icon: 'leaf',
    tint: '#DDF3E2',
    source: 'Tematica de examen · 5 subiecte, împărțite în 17 teme',
    modules: [
      { id: 'ramura', title: 'Ramură a dreptului public: obiective și principii', topics: '1–3' },
      { id: 'raport', title: 'Raportul juridic de mediu și izvoarele', topics: '4–5' },
      { id: 'raspundere', title: 'Răspunderea penală, contravențională, internațională și patrimonială', topics: '6–9' },
      { id: 'regim', title: 'Regimul apei, solului, aerului, subsolului, florei și faunei', topics: '10–15' },
      { id: 'dauna', title: 'Dauna de mediu și dauna civilă; deteriorare vs. distrugere', topics: '16–17' },
    ],
  },
  { id: 'transportului', name: 'Dreptul transportului', short: 'Transport', description: 'Contractele de transport, siguranța traficului, răspunderea transportatorului.', icon: 'car', tint: '#FFF0D6', modules: [], comingSoon: true },
  { id: 'criminalistica', name: 'Criminalistică', short: 'Criminalistică', description: 'Tehnica, tactica și metodica criminalistică.', icon: 'fingerprint', tint: '#FFF0C9', modules: [], comingSoon: true },
  { id: 'administrativ', name: 'Drept administrativ', short: 'Administrativ', description: 'Administrația publică și actul administrativ.', icon: 'stamp', tint: '#E4F3D6', modules: [], comingSoon: true },
  { id: 'contraventional', name: 'Drept contravențional', short: 'Contravențional', description: 'Contravenția, sancțiunile și procesul contravențional.', icon: 'whistle', tint: '#FFE0E0', modules: [], comingSoon: true },
]

/** Numărul temei din chestionar ("12. …" → 12), ca întrebările adăugate ulterior să apară lângă tema lor. */
const topicNo = (q: Question) => parseInt(q.topic, 10) || 0

// Sortare stabilă după temă: ID-urile rămân cele din ordinea de scriere, doar afișarea urmează chestionarul.
export const QUESTIONS: Question[] = [...succesiuniQuestions, ...procesualPenalQuestions, ...dreptPenalQuestions, ...mediuQuestions]
  .map((q, i) => ({ q, i }))
  .sort((a, b) => a.q.subjectId.localeCompare(b.q.subjectId) || topicNo(a.q) - topicNo(b.q) || a.i - b.i)
  .map(({ q }) => q)

export const QUESTION_BY_ID: Record<string, Question> = Object.fromEntries(QUESTIONS.map(q => [q.id, q]))

export const subjectById = (id: string) => SUBJECTS.find(s => s.id === id)
export const questionsFor = (subjectId: string, moduleId?: string) =>
  QUESTIONS.filter(q => q.subjectId === subjectId && (!moduleId || q.moduleId === moduleId))
