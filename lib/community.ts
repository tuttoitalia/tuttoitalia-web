'use client'

// Helper dei servizi community (annunci, incontri, messaggi, club, membership).
// Il sito è statico: tutto passa dalle API di my.tuttoitalia.ch col token membro.
import '@/lib/primo-del-mese'
import { leggiMembro, salvaMembro } from '@/lib/membro'
import { senzaTrattinoDeep } from '@/lib/senza-trattino.mjs'
import type { MotivoAccesso } from '@/components/AccessoModale'

export const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'

/** Chiamata a /api/pubblico/community/<path>. Col token se il membro è loggato. */
export async function api(path: string, init?: RequestInit, giaVerificato = false): Promise<{ ok: boolean; status: number; dati: any }> {
  const r = await apiUnaVolta(path, init)
  // pubblicazione che chiede il cellulare confermato (17.11.2026): si apre components/VerificaTelefono
  // (montata in AccountMenu) e, a numero confermato, la richiesta riparte da sola una volta
  if (!giaVerificato && r.status === 403 && r.dati?.codice === 'telefono' && (window as unknown as { __verificaTelefono?: boolean }).__verificaTelefono) {
    const ok = await new Promise<boolean>(esito => window.dispatchEvent(new CustomEvent('verifica-telefono', { detail: { esito } })))
    if (ok) return api(path, init, true)
  }
  return r
}

async function apiUnaVolta(path: string, init?: RequestInit): Promise<{ ok: boolean; status: number; dati: any }> {
  const m = leggiMembro()
  const r = await fetch(`${ADMIN}/api/pubblico/community/${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(m ? { Authorization: `Bearer ${m.token}` } : {}), ...(init?.headers || {}) },
  })
  if (r.status === 401 && m) salvaMembro(null)   // token scaduto: si torna ospiti
  // senzaTrattinoDeep: il trattino lungo non deve mai comparire sul sito
  const dati = senzaTrattinoDeep(await r.json().catch(() => ({})))
  return { ok: r.ok, status: r.status, dati }
}

/** Apre la modale di accesso/registrazione dell'header. `motivo`: cosa voleva fare il lettore
 *  (es. salvare un articolo), mostrato in testa al popup. */
export function apriAccesso(modo: 'login' | 'registra' = 'registra', motivo?: MotivoAccesso) {
  window.dispatchEvent(new CustomEvent('apri-accesso', { detail: motivo ? { modo, motivo } : modo }))
}

/** Rimpicciolisce la foto nel browser (max lato px, JPEG) e la manda al server. */
export async function caricaFoto(file: File, cartella: 'annunci' | 'profili' | 'club' | 'segnalazioni' | 'membri' | 'staff'): Promise<string> {
  const lato = cartella === 'membri' ? 600 : cartella === 'profili' ? 1000 : cartella === 'staff' ? 1400 : 1600
  const img = await new Promise<HTMLImageElement>((ok, ko) => {
    const u = URL.createObjectURL(file)
    const i = new Image()
    i.onload = () => { URL.revokeObjectURL(u); ok(i) }
    i.onerror = () => { URL.revokeObjectURL(u); ko(new Error('foto')) }
    i.src = u
  })
  const k = Math.min(1, lato / Math.max(img.naturalWidth, img.naturalHeight))
  const c = document.createElement('canvas')
  c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k)
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
  const data = c.toDataURL('image/jpeg', 0.85)
  const r = await api('foto', { method: 'POST', body: JSON.stringify({ data, cartella }) })
  if (!r.ok || !r.dati?.url) throw new Error(r.dati?.error || 'foto')
  return r.dati.url as string
}

export function formatPrezzo(prezzo: number | null | undefined, valuta: string, unita?: string | null, perUnita?: Record<string, string>) {
  if (prezzo == null) return null
  const n = Number(prezzo).toLocaleString('de-CH', { maximumFractionDigits: 2 })
  const u = unita && unita !== 'totale' && perUnita?.[unita] ? ` ${perUnita[unita]}` : ''
  return `${valuta} ${n}${u}`
}

export function dataBreve(iso: string | null | undefined, lang: string) {
  if (!iso) return ''
  const loc = { it: 'it-CH', de: 'de-CH', fr: 'fr-CH', en: 'en-GB' }[lang] || 'it-CH'
  return new Date(iso).toLocaleDateString(loc, { day: 'numeric', month: 'short', year: 'numeric' })
}

// Cantoni e regioni: il valore salvato è sempre lo stesso, cambia solo l'etichetta.
export const CANTONI = ['AG', 'AI', 'AR', 'BE', 'BL', 'BS', 'FR', 'GE', 'GL', 'GR', 'JU', 'LU', 'NE', 'NW', 'OW', 'SG', 'SH', 'SO', 'SZ', 'TG', 'TI', 'UR', 'VD', 'VS', 'ZG', 'ZH']
export const REGIONI_IT = ['Abruzzo', 'Basilicata', 'Calabria', 'Campania', 'Emilia-Romagna', 'Friuli-Venezia Giulia', 'Lazio', 'Liguria', 'Lombardia', 'Marche', 'Molise', 'Piemonte', 'Puglia', 'Sardegna', 'Sicilia', 'Toscana', 'Trentino-Alto Adige', 'Umbria', "Valle d'Aosta", 'Veneto']
