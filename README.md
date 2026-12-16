# PâsPâs Academy — platformă kawaii de pregătire pentru examene

React + TypeScript + Vite + Tailwind CSS v4. Build într-un singur fișier HTML (`vite-plugin-singlefile`).

```sh
npm install
npm run dev     # server local
npm run build   # dist/index.html (un singur fișier, gata de publicat)
```

## Publicare (GitHub Pages)
Site public: https://georgemahari.github.io/P-sP-s-Academy/
- Fiecare push în `main` publică automat site-ul (`.github/workflows/pages.yml`). Se lucrează pe `George`; merge în `main` = publicare.
- O singură dată: Settings → Pages → Source: **GitHub Actions**.
- Cheia Supabase pentru build: Settings → Secrets and variables → Actions → **Variables** → `SUPABASE_ANON_KEY`.

## Conturi și sincronizare (Supabase)
Opțional: fără configurare, site-ul merge doar local, ca înainte.
1. Creează un proiect gratuit pe [supabase.com](https://supabase.com).
2. SQL Editor → rulează `db/schema.sql` (un singur tabel, `progress`, cu reguli RLS).
3. Copiază `.env.example` în `.env.local` și completează URL-ul și cheia `anon` (Project Settings → API).
4. Repornește `npm run dev`. În header apare butonul „Intră în cont”.

Utilizatorii (email + parolă) sunt în `auth.users`, gestionat de Supabase. Progresul fiecăruia e un rând JSON în `public.progress`.

## Structură
- `src/data/types.ts` — tipurile (Subject, Module, Question) + formatul compact de scriere a întrebărilor
- `src/data/subjects.ts` — definițiile materiilor și modulelor (10 materii; 2 cu întrebări)
- `src/data/questions/*.ts` — băncile de întrebări (un fișier per materie)
- `src/lib/quiz.ts` — logica sesiunii (selecție, amestecare variante, scor)
- `src/lib/progress.ts` — progres, serii, obiectiv zilnic (localStorage)
- `src/lib/achievements.ts` — realizări
- `src/components/Cat.tsx` — mascota PâsPâs (SVG inline animat cu CSS: respirație, clipit, coadă, urechi, minge de lână, rostogolire, ochi care urmăresc cursorul, „miau” la click; stări: idle / study / happy / confused / sleep)
- `src/components/SubjectIcon.tsx` — iconițele kawaii ale materiilor
- `src/screens/*` — Acasă, Materii, Materie (module), Quiz, Rezultate, Progres, Autentificare (`#autentificare`), Profil (`#profil`)

## Cum adaugi o materie nouă
1. Creează `src/data/questions/<materie>.ts` cu rânduri `[modul, temă, întrebare, [variante], indexCorect, explicație]`.
2. În `subjects.ts`: scoate `comingSoon`, adaugă `modules` și include întrebările în `QUESTIONS`.

Întrebările sunt pentru exersare; verifică-le cu suportul de curs.
