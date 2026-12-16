import { createClient, type User } from '@supabase/supabase-js'
import { useSyncExternalStore } from 'react'
import { getProgress, mergeProgress, replaceProgress, resetProgress, setName, subscribeProgress, type ProgressState } from './progress'

/**
 * Conturi + sincronizarea progresului în Supabase.
 * Fără VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY site-ul merge ca înainte, doar local.
 * Tabelul: public.progress (user_id, data jsonb, updated_at). Vezi db/schema.sql.
 */
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
const sb = url && key ? createClient(url, key) : null

export const cloudEnabled = !!sb

export type SyncStatus = 'idle' | 'saving' | 'saved' | 'offline'
/** recovery = utilizatorul a venit din emailul „Resetează parola” și trebuie să-și aleagă una nouă. */
interface CloudState { user: User | null; ready: boolean; status: SyncStatus; lastSync: number; recovery: boolean }

let cs: CloudState = { user: null, ready: !sb, status: 'idle', lastSync: 0, recovery: false }
const subs = new Set<() => void>()
const set = (patch: Partial<CloudState>) => { cs = { ...cs, ...patch }; subs.forEach(f => f()) }

export function useCloud(): CloudState {
  return useSyncExternalStore(cb => { subs.add(cb); return () => { subs.delete(cb) } }, () => cs)
}

// ── Sincronizare: citește rândul din cloud, îl unește cu progresul local, salvează rezultatul în ambele părți.
let applying = false
let running: Promise<void> | null = null
let again = false

async function syncNow(): Promise<void> {
  if (!sb || !cs.user) return
  if (running) { again = true; return running }
  running = (async () => {
    set({ status: 'saving' })
    try {
      const uid = cs.user!.id
      const { data, error } = await sb.from('progress').select('data').eq('user_id', uid).maybeSingle()
      if (error) throw error
      const local = getProgress()
      let merged = data?.data ? mergeProgress(local, data.data as Partial<ProgressState>) : local
      // pseudonimul ales la înregistrare (salvat în cont) completează un profil fără nume, de ex. pe alt dispozitiv
      const nick = cs.user!.user_metadata?.nickname as string | undefined
      if (!merged.name && nick) merged = { ...merged, name: nick }
      if (JSON.stringify(merged) !== JSON.stringify(local)) {
        applying = true
        try { replaceProgress(merged) } finally { applying = false }
      }
      const { error: upErr } = await sb.from('progress')
        .upsert({ user_id: uid, data: merged, updated_at: new Date().toISOString() })
      if (upErr) throw upErr
      set({ status: 'saved', lastSync: Date.now() })
    } catch {
      set({ status: 'offline' })
    } finally {
      running = null
      if (again) { again = false; void syncNow() }
    }
  })()
  return running
}

let timer: ReturnType<typeof setTimeout> | undefined
function scheduleSync(ms = 1500) {
  clearTimeout(timer)
  timer = setTimeout(() => void syncNow(), ms)
}

if (sb) {
  // Orice răspuns / sesiune nouă se urcă în cloud după o scurtă pauză (grupează mai multe schimbări).
  subscribeProgress(() => { if (!applying && cs.user) scheduleSync() })
  // La revenirea în tab sau online, aducem ce s-a lucrat pe alte dispozitive.
  addEventListener('focus', () => cs.user && scheduleSync(200))
  addEventListener('online', () => cs.user && scheduleSync(200))
  // La închiderea tabului, încercăm să salvăm imediat.
  addEventListener('pagehide', () => { if (cs.user && timer) { clearTimeout(timer); void syncNow() } })

  sb.auth.getSession().then(({ data }) => {
    set({ user: data.session?.user ?? null, ready: true })
    if (data.session) void syncNow()
  })
  sb.auth.onAuthStateChange((event, session) => {
    const prev = cs.user?.id
    set({ user: session?.user ?? null, ready: true, ...(event === 'PASSWORD_RECOVERY' ? { recovery: true } : {}) })
    if ((event === 'SIGNED_IN' || event === 'PASSWORD_RECOVERY') && session && session.user.id !== prev) void syncNow()
  })
}

// ── Autentificare
const RO: [RegExp, string][] = [
  [/invalid login credentials/i, 'Email sau parolă greșită.'],
  [/already registered|already been registered/i, 'Există deja un cont cu acest email. Intră în cont.'],
  [/email not confirmed/i, 'Confirmă mai întâi adresa de email (verifică inboxul și Spam).'],
  [/password.*(at least|short|characters)/i, 'Parola trebuie să aibă cel puțin 6 caractere.'],
  [/invalid.*email|email.*invalid/i, 'Adresa de email nu este validă.'],
  [/rate limit|too many/i, 'Prea multe încercări. Așteaptă puțin și încearcă din nou.'],
  [/fetch|network/i, 'Nu există conexiune la internet.'],
]
const ro = (msg: string) => RO.find(([re]) => re.test(msg))?.[1] ?? 'Ceva n-a mers. Încearcă din nou.'

export type AuthResult = { ok: true; needsConfirm?: boolean } | { ok: false; error: string }

export async function signIn(email: string, password: string): Promise<AuthResult> {
  if (!sb) return { ok: false, error: 'Conturile nu sunt configurate.' }
  const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password })
  return error ? { ok: false, error: ro(error.message) } : { ok: true }
}

export async function signUp(email: string, password: string, nickname: string): Promise<AuthResult> {
  if (!sb) return { ok: false, error: 'Conturile nu sunt configurate.' }
  const nick = nickname.trim().slice(0, 24)
  const { data, error } = await sb.auth.signUp({
    email: email.trim(),
    password,
    options: {
      // linkul din emailul de confirmare revine pe pagina de unde s-a creat contul (site-ul public sau localhost)
      emailRedirectTo: backHere(),
      data: { nickname: nick },
    },
  })
  if (error) return { ok: false, error: ro(error.message) }
  setName(nick)
  // Dacă în Supabase e activă confirmarea emailului, sesiunea apare abia după click pe link.
  return { ok: true, needsConfirm: !data.session }
}

const backHere = () => location.origin + location.pathname

/** Trimite emailul cu link de resetare; linkul revine pe site și deschide Profilul cu formularul de parolă nouă. */
export async function resetPassword(email: string): Promise<AuthResult> {
  if (!sb) return { ok: false, error: 'Conturile nu sunt configurate.' }
  const { error } = await sb.auth.resetPasswordForEmail(email.trim(), { redirectTo: backHere() })
  return error ? { ok: false, error: ro(error.message) } : { ok: true }
}

export async function updatePassword(password: string): Promise<AuthResult> {
  if (!sb) return { ok: false, error: 'Conturile nu sunt configurate.' }
  const { error } = await sb.auth.updateUser({ password })
  if (error) return { ok: false, error: /different from the old/i.test(error.message) ? 'Parola nouă trebuie să fie diferită de cea veche.' : ro(error.message) }
  set({ recovery: false })
  return { ok: true }
}

export async function signOut() {
  if (!sb) return
  clearTimeout(timer)
  await syncNow()            // nu pierdem ultimele răspunsuri
  await sb.auth.signOut()
  set({ user: null, status: 'idle', lastSync: 0, recovery: false })
  resetProgress()            // pe acest dispozitiv nu mai rămâne progresul contului
}
