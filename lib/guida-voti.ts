// Voti dei lettori alla guida dei ristoranti (25.11.2026): i voti del Sondaggio Birra Moretti
// (content/guida-voti-sondaggio.json, una persona = un voto per locale) e le stelle dei membri del
// sito, lette e scritte su my.tuttoitalia.ch/api/pubblico/guida/voti (tuttoitalia-platform,
// lib/guida-voti.ts). La chiave del locale e' la stessa nei due repo: «zurigo-luigia».
import dati from '@/content/guida-voti-sondaggio.json'
import type { Citta } from '@/lib/guida-citta'

export const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'
export const CRITERI = ['ambiente', 'cucina', 'servizio', 'prezzo'] as const
export type Criterio = typeof CRITERI[number]
export type Media = { voti: number; stelle: number | null } & Partial<Record<Criterio, number | null>>
export type MioVoto = { stelle: number } & Partial<Record<Criterio, number | null>> & { commento?: string | null }

/** Chiave stabile: senza accenti, minuscole, apostrofi e simboli = trattino. */
export const slugVoto = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’‘`´']/g, ' ')
  .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().replace(/ +/g, '-')
export const chiaveGuida = (area: Citta, nome: string) => `${area}-${slugVoto(nome)}`

export type LocaleSondaggio = { chiave: string; nome: string; citta: string | null; voti: number; in_guida: boolean; area?: Citta; tipo?: 'ristoranti' | 'pizzerie'
  /** Segnalati: dove sono (cercati sul web, 25.11.2026). approx = solo il centro del paese; estero = fuori dalla Svizzera, non in cartina (il paese del sondaggio e' di chi ha votato, non del locale) */
  indirizzo?: string; cap?: string; sito?: string; lat?: number; lon?: number; approx?: boolean; chiuso?: boolean; estero?: boolean }
export const SONDAGGIO = dati as { fonte: string; persone: number; aggiornato: string; locali: LocaleSondaggio[] }
export const VOTI_SONDAGGIO: Record<string, number> = Object.fromEntries(SONDAGGIO.locali.map(l => [l.chiave, l.voti]))
/** I locali segnalati solo dai lettori (non nella selezione della redazione). */
export const SEGNALATI = SONDAGGIO.locali.filter(l => !l.in_guida)

type Risposta = { ok: boolean; status: number; dati: { medie?: Record<string, Media>; miei?: Record<string, MioVoto>; error?: string; media?: Media } }
async function chiama(qs: string, token?: string | null, init?: RequestInit): Promise<Risposta> {
  try {
    const r = await fetch(`${ADMIN}/api/pubblico/guida/voti${qs}`, {
      ...init, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(init?.headers || {}) },
    })
    return { ok: r.ok, status: r.status, dati: await r.json().catch(() => ({})) }
  } catch { return { ok: false, status: 0, dati: {} } }
}
export const leggiMedie = async () => (await chiama('')).dati.medie || {}
export const leggiMiei = async (token: string) => (await chiama('?miei=1', token)).dati.miei || {}
export const salvaVoto = (token: string, chiave: string, v: MioVoto) => chiama('', token, { method: 'POST', body: JSON.stringify({ chiave, ...v }) })
