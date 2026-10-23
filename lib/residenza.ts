// Dove abita o si trova il lettore, per la pubblicità e le notizie locali (zona per comune del
// gestionale, 23.10.2026). L'ad-server (my.tuttoitalia.ch, lib/comuni-ch.ts) cerca il comune così:
//   1. CAP della residenza del membro (profilo, «Dove abiti in Svizzera»), ricordato qui 12 ore;
//   2. posizione scelta a mano nella fascia «Dalla tua regione» (CAP o coordinate);
//   3. senza nessuno dei due, la connessione (lo legge il server, qui non serve niente).
import { leggiMembro } from './membro'
import { LS_POS } from './zona-head'

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'
export const LS_RES = 'residenza-cap'
const DURATA = 12 * 3600_000

/** Ricorda il CAP di residenza (dopo il salvataggio del profilo o la lettura delle preferenze). */
export function salvaResidenza(cap: string | null | undefined) {
  try {
    const c = String(cap || '').match(/^\d{4}$/)?.[0]
    localStorage.setItem(LS_RES, JSON.stringify({ cap: c || null, t: Date.now() }))
  } catch { /* storage non disponibile */ }
}

/** Per i membri: rilegge il CAP di residenza dal profilo se il ricordo è più vecchio di 12 ore. */
export async function aggiornaResidenza() {
  try {
    const m = leggiMembro()
    if (!m?.token) { localStorage.removeItem(LS_RES); return }
    const v = JSON.parse(localStorage.getItem(LS_RES) || 'null')
    if (v && Date.now() - v.t < DURATA) return
    const r = await fetch(`${ADMIN}/api/pubblico/preferenze`, { headers: { Authorization: `Bearer ${m.token}` } })
    if (!r.ok) return
    salvaResidenza((await r.json())?.cap)
  } catch { /* niente: vale la connessione */ }
}

/** Parametri per l'ad-server e per /api/pubblico/zona: '&cap=8048', '&lat=..&lon=..' o ''. */
export function posizioneBanner(): string {
  try {
    if (leggiMembro()?.token) {
      const v = JSON.parse(localStorage.getItem(LS_RES) || 'null')
      if (v?.cap) return `&cap=${v.cap}`
    }
    const p = JSON.parse(localStorage.getItem(LS_POS) || 'null')
    if (p && p.z !== 'italia') {
      const cap = String(p.label || '').match(/^(\d{4})\b/)?.[1]
      if (cap) return `&cap=${cap}`
      if (Number.isFinite(p.lat) && Number.isFinite(p.lon)) return `&lat=${Number(p.lat).toFixed(4)}&lon=${Number(p.lon).toFixed(4)}`
    }
  } catch { /* storage non disponibile */ }
  return ''
}
