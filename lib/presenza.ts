// Foto profilo e stato online dei membri (Cirano, 25.10.2026). Il gestionale risponde da
// my.tuttoitalia.ch/api/pubblico/presenza (tuttoitalia-platform, lib/presenza.ts).
// - avviaPresenza: con l'accesso fatto manda «sono online» subito e ogni 2 minuti, solo con la
//   pagina in primo piano; il profilo (nome, foto, interruttore) arriva con l'evento 'profilo-membro'.
// - presenzaDi: foto e stato di altri membri (commenti, messaggi). Lo stato lo vede solo chi ha
//   fatto l'accesso e tiene acceso «Mostra agli altri membri quando sono online».
import type { Lang } from './i18n'
import { eRobot } from '@/lib/robot'

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'
export type ProfiloMembro = { nome: string; foto: string | null; mostraOnline: boolean }
export type Stato = 'online' | 'recente' | null
export type Presenza = { foto: string | null; iniziali: string; stato: Stato; visto_at: string | null }

const LS = 'profilo-membro'
let ultimo: ProfiloMembro | null = null

export function profiloSalvato(): ProfiloMembro | null {
  if (ultimo) return ultimo
  try { return JSON.parse(localStorage.getItem(LS) || 'null') } catch { return null }
}
function annuncia(p: ProfiloMembro | null) {
  ultimo = p
  try { if (p) localStorage.setItem(LS, JSON.stringify(p)); else localStorage.removeItem(LS) } catch { /* storage */ }
  try { window.dispatchEvent(new CustomEvent('profilo-membro', { detail: p })) } catch { /* ssr */ }
}

async function segnale(token: string) {
  const r = await fetch(`${ADMIN}/api/pubblico/presenza`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } }).catch(() => null)
  if (!r?.ok) return
  const d = await r.json().catch(() => null)
  if (d?.profilo) annuncia(d.profilo)
}

/** Da chiamare con l'accesso fatto; restituisce la funzione che lo ferma. */
export function avviaPresenza(token: string): () => void {
  segnale(token)
  const id = window.setInterval(() => { if (document.visibilityState === 'visible') segnale(token) }, 120_000)
  const torna = () => { if (document.visibilityState === 'visible') segnale(token) }
  document.addEventListener('visibilitychange', torna)
  return () => { window.clearInterval(id); document.removeEventListener('visibilitychange', torna) }
}

export function dimenticaProfilo() { annuncia(null) }

/** Salva foto (url o null) o interruttore; aggiorna il profilo per tutta la pagina. */
export async function salvaProfilo(token: string, patch: { foto?: string | null; mostraOnline?: boolean }): Promise<boolean> {
  const r = await fetch(`${ADMIN}/api/pubblico/presenza`, { method: 'PATCH', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(patch) }).catch(() => null)
  const d = r ? await r.json().catch(() => null) : null
  if (r?.ok && d?.profilo) { annuncia(d.profilo); return true }
  return false
}

export async function presenzaDi(ids: string[], token?: string | null): Promise<Record<string, Presenza>> {
  const l = [...new Set(ids.filter(Boolean))].slice(0, 200)
  if (!l.length || eRobot()) return {}
  const r = await fetch(`${ADMIN}/api/pubblico/presenza?ids=${l.join(',')}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} }).catch(() => null)
  const d = r?.ok ? await r.json().catch(() => null) : null
  return d?.presenza || {}
}

const T: Record<Lang, { online: string; min: (n: number) => string; ore: (n: number) => string; ieri: string; giorni: (n: number) => string }> = {
  it: { online: 'Online', min: n => `Online ${n} ${n === 1 ? 'minuto' : 'minuti'} fa`, ore: n => `Online ${n} ${n === 1 ? 'ora' : 'ore'} fa`, ieri: 'Online ieri', giorni: n => `Online ${n} giorni fa` },
  de: { online: 'Online', min: n => `Vor ${n} ${n === 1 ? 'Minute' : 'Minuten'} online`, ore: n => `Vor ${n} ${n === 1 ? 'Stunde' : 'Stunden'} online`, ieri: 'Gestern online', giorni: n => `Vor ${n} Tagen online` },
  fr: { online: 'En ligne', min: n => `En ligne il y a ${n} min`, ore: n => `En ligne il y a ${n} h`, ieri: 'En ligne hier', giorni: n => `En ligne il y a ${n} jours` },
  en: { online: 'Online', min: n => `Online ${n} min ago`, ore: n => `Online ${n} ${n === 1 ? 'hour' : 'hours'} ago`, ieri: 'Online yesterday', giorni: n => `Online ${n} days ago` },
}

/** «Online», «Online 8 minuti fa», «Online ieri»...; vuoto se lo stato non si vede. */
export function testoStato(p: Pick<Presenza, 'stato' | 'visto_at'> | null | undefined, lang: Lang): string {
  if (!p?.visto_at) return ''
  const t = T[lang] || T.it
  if (p.stato === 'online') return t.online
  const min = Math.max(1, Math.round((Date.now() - Date.parse(p.visto_at)) / 60_000))
  if (min < 60) return t.min(min)
  if (min < 24 * 60) return t.ore(Math.round(min / 60))
  const giorni = Math.round(min / 1440)
  if (giorni <= 1) return t.ieri
  return giorni <= 30 ? t.giorni(giorni) : ''
}

/** Quanti membri sono online adesso (contatore nell'header); null se non risponde. */
export async function contaOnline(): Promise<number | null> {
  if (eRobot()) return null
  const r = await fetch(`${ADMIN}/api/pubblico/presenza?conta=1`).catch(() => null)
  const d = r?.ok ? await r.json().catch(() => null) : null
  return typeof d?.online === 'number' ? d.online : null
}
