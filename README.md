# PâsPâs Academy — platformă kawaii de pregătire pentru examene

React + TypeScript + Vite + Tailwind CSS v4. Build într-un singur fișier HTML (`vite-plugin-singlefile`).

```sh
npm install
npm run dev     # server local
npm run build   # dist/index.html (un singur fișier, gata de publicat)
```

## Structură
- `src/data/types.ts` — tipurile (Subject, Module, Question) + formatul compact de scriere a întrebărilor
- `src/data/subjects.ts` — definițiile materiilor și modulelor (10 materii; 2 cu întrebări)
- `src/data/questions/*.ts` — băncile de întrebări (un fișier per materie)
- `src/lib/quiz.ts` — logica sesiunii (selecție, amestecare variante, scor)
- `src/lib/progress.ts` — progres, serii, obiectiv zilnic (localStorage)
- `src/lib/achievements.ts` — realizări
- `src/components/Cat.tsx` — mascota PâsPâs (SVG inline animat cu CSS: respirație, clipit, coadă, urechi, minge de lână, rostogolire, ochi care urmăresc cursorul, „miau” la click; stări: idle / study / happy / confused / sleep)
- `src/components/SubjectIcon.tsx` — iconițele kawaii ale materiilor
- `src/screens/*` — Acasă, Materii, Materie (module), Quiz, Rezultate, Progres

## Cum adaugi o materie nouă
1. Creează `src/data/questions/<materie>.ts` cu rânduri `[modul, temă, întrebare, [variante], indexCorect, explicație]`.
2. În `subjects.ts`: scoate `comingSoon`, adaugă `modules` și include întrebările în `QUESTIONS`.

Întrebările sunt pentru exersare; verifică-le cu suportul de curs.
