'use client'

import { useCallback, useEffect, useState } from 'react'
import type { Lang } from '@/lib/i18n'
import { LS_POS } from '@/lib/zona-head'
import { leggiMembro } from '@/lib/membro'
import { LS_RES, salvaResidenza } from '@/lib/residenza'
import type { Coord } from '@/lib/luoghi-coord'
import { comuneUfficiale } from '@/lib/nomi-comuni'

// Posizione del lettore per la guida ristoranti (versione A scelta da Cirano il 26.10.2026: i locali
// piu' vicini a lui con i km). Ordine:
//   1. posizione scritta o scelta da lui con «Cambia» (vale finche' non torna all'automatica);
//   2. posizione del dispositivo: la guida chiede il permesso, il box della rubrica la usa solo
//      se il permesso c'e' gia' (o se il lettore tocca «Usa la mia posizione»);
//   3. CAP di residenza del profilo membro («Dove abiti in Svizzera»);
//   4. zona scelta in home in «Dalla tua regione» (components/DallaTuaRegione.tsx);
//   5. connessione (geo IP), poi ?citta= della guida, poi Zurigo.
// La richiesta del dispositivo puo' restare aperta a lungo (il lettore non risponde): intanto si
// mostra il ripiego e si passa al dispositivo appena arriva.
export type FontePos = 'scelta' | 'gps' | 'profilo' | 'zona' | 'ip' | 'predefinita'
export type PosLettore = { c: Coord; nome: string; fonte: FontePos }
type Salvata = { lat: number; lon: number; nome: string }

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'
const LS_SCELTA = 'gastro-posizione'
const LS_CAP = 'gastro-cap-coord'
const SS_GPS = 'gastro-gps-nome'

const leggi = <T,>(s: Storage | undefined, k: string): T | null => {
  try { return JSON.parse(s?.getItem(k) || 'null') } catch { return null }
}
const scrivi = (s: Storage | undefined, k: string, v: unknown) => {
  try { if (v == null) s?.removeItem(k); else s?.setItem(k, JSON.stringify(v)) } catch { /* storage non disponibile */ }
}
const valida = (v: Salvata | null): v is Salvata => !!v && Number.isFinite(v.lat) && Number.isFinite(v.lon)

// «5075 Bözen» da un indirizzo di OpenStreetMap
function nomeLuogo(a: Record<string, string>, ripiego = ''): string {
  const loc = a.village || a.town || a.city || a.municipality || a.hamlet || a.suburb || ''
  const cap = String(a.postcode || '').split(/[;,]/)[0].trim()
  return [cap, loc].filter(Boolean).join(' ') || ripiego
}

/** CAP (4 cifre = Svizzera, 5 = Italia) o nome di localita -> posizione (OpenStreetMap). */
export async function cercaLuogo(testo: string, lang: Lang): Promise<Salvata | null> {
  const t = testo.trim()
  if (!t) return null
  const q = new URLSearchParams({ format: 'jsonv2', addressdetails: '1', limit: '1', 'accept-language': lang })
  if (/^\d{4}$/.test(t)) { q.set('postalcode', t); q.set('countrycodes', 'ch') }
  else if (/^\d{5}$/.test(t)) { q.set('postalcode', t); q.set('countrycodes', 'it') }
  else { const uff = comuneUfficiale(t); q.set('q', uff ? `${uff}, Schweiz` : t); q.set('countrycodes', uff ? 'ch' : 'ch,it') } // Zurigo, Lucerna, Genf: nome ufficiale
  const g = await fetch(`https://nominatim.openstreetmap.org/search?${q}`).then(r => (r.ok ? r.json() : null)).catch(() => null)
  const x = g?.[0]
  if (!x) return null
  return { lat: Number(x.lat), lon: Number(x.lon), nome: nomeLuogo(x.address || {}, t) }
}

// Nome della localita per le coordinate del dispositivo, ricordato nella sessione
async function nomeDa(c: Coord, lang: Lang): Promise<string> {
  const chiave = `${c[0].toFixed(2)},${c[1].toFixed(2)}`
  const v = leggi<{ k: string; nome: string }>(typeof window === 'undefined' ? undefined : sessionStorage, SS_GPS)
  if (v?.k === chiave) return v.nome
  const q = new URLSearchParams({ format: 'jsonv2', lat: String(c[0]), lon: String(c[1]), zoom: '14', addressdetails: '1', 'accept-language': lang })
  const g = await fetch(`https://nominatim.openstreetmap.org/reverse?${q}`).then(r => (r.ok ? r.json() : null)).catch(() => null)
  const nome = nomeLuogo(g?.address || {})
  if (nome) scrivi(sessionStorage, SS_GPS, { k: chiave, nome })
  return nome
}

function dispositivo(): Promise<Coord | null> {
  return new Promise(ok => {
    if (!navigator.geolocation) return ok(null)
    navigator.geolocation.getCurrentPosition(p => ok([p.coords.latitude, p.coords.longitude]), () => ok(null),
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 10 * 60_000 })
  })
}

async function permessoDato(): Promise<boolean> {
  try { return (await navigator.permissions.query({ name: 'geolocation' as PermissionName })).state === 'granted' } catch { return false }
}

// CAP di residenza del membro -> coordinate, ricordate per CAP
async function dalProfilo(lang: Lang): Promise<Salvata | null> {
  const m = leggiMembro()
  if (!m?.token) return null
  let cap = leggi<{ cap: string | null; t: number }>(localStorage, LS_RES)?.cap || null
  if (!cap) {
    const p = await fetch(`${ADMIN}/api/pubblico/preferenze`, { headers: { Authorization: `Bearer ${m.token}` } })
      .then(r => (r.ok ? r.json() : null)).catch(() => null)
    cap = String(p?.cap || '').match(/^\d{4}$/)?.[0] || null
    if (p) salvaResidenza(cap)
  }
  if (!cap) return null
  const memo = leggi<Record<string, Salvata>>(localStorage, LS_CAP) || {}
  if (valida(memo[cap])) return memo[cap]
  const l = await cercaLuogo(cap, lang)
  if (l) scrivi(localStorage, LS_CAP, { ...memo, [cap]: l })
  return l
}

// predefinita = stato iniziale (anche nell'HTML statico); ultima = ultimo ripiego, letto nel browser.
// fissa: pagine di una citta (/rubrica/<slug>/guida/<citta>): resta su predefinita, niente ricerca automatica.
export function usePosizioneLettore(lang: Lang, predefinita: PosLettore, chiediDispositivo: boolean, ultima?: (lang: Lang) => PosLettore, fissa = false) {
  const [pos, setPos] = useState<PosLettore>(predefinita)
  const [pronta, setPronta] = useState(fissa)
  const [manuale, setManuale] = useState(false)
  const [giro, setGiro] = useState(0)

  useEffect(() => {
    let annulla = false
    let daDispositivo = false
    const metti = (p: PosLettore) => { if (!annulla) { setPos(p); setPronta(true) } }
    if (fissa) { metti(predefinita); return () => { annulla = true } }
    const s = leggi<Salvata>(localStorage, LS_SCELTA)
    if (valida(s)) { setManuale(true); metti({ c: [s.lat, s.lon], nome: s.nome, fonte: 'scelta' }); return () => { annulla = true } }
    setManuale(false)

    // Dispositivo: se arriva vince sui ripieghi
    ;(async () => {
      if (!chiediDispositivo && !(await permessoDato())) return
      const c = await dispositivo()
      if (!c || annulla) return
      daDispositivo = true
      metti({ c, nome: '', fonte: 'gps' })
      const nome = await nomeDa(c, lang)
      if (!annulla && nome) setPos(p => (p.fonte === 'gps' ? { ...p, nome } : p))
    })()

    // Ripieghi: profilo, zona della home, connessione, predefinita
    ;(async () => {
      const ripiego = (p: PosLettore) => { if (!daDispositivo) metti(p) }
      const prof = await dalProfilo(lang).catch(() => null)
      if (prof) return ripiego({ c: [prof.lat, prof.lon], nome: prof.nome, fonte: 'profilo' })
      const z = leggi<{ z: string; lat: number; lon: number; label: string }>(localStorage, LS_POS)
      if (z && z.z !== 'italia' && Number.isFinite(z.lat) && Number.isFinite(z.lon)) return ripiego({ c: [z.lat, z.lon], nome: String(z.label || ''), fonte: 'zona' })
      const g = await fetch(`${ADMIN}/api/pubblico/geo`).then(r => (r.ok ? r.json() : null)).catch(() => null)
      if (g?.country === 'CH' && Number.isFinite(g.lat) && Number.isFinite(g.lon)) return ripiego({ c: [g.lat, g.lon], nome: String(g.city || ''), fonte: 'ip' })
      ripiego(ultima ? ultima(lang) : predefinita)
    })()
    return () => { annulla = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, chiediDispositivo, giro, fissa])

  // Scelta del lettore: CAP, localita o citta della guida
  const scegli = useCallback((l: Salvata) => {
    scrivi(localStorage, LS_SCELTA, l)
    setManuale(true); setPos({ c: [l.lat, l.lon], nome: l.nome, fonte: 'scelta' }); setPronta(true)
  }, [])
  const scegliTesto = useCallback(async (testo: string) => {
    const l = await cercaLuogo(testo, lang)
    if (l) scegli(l)
    return !!l
  }, [lang, scegli])
  // «Usa la mia posizione»: chiede il permesso, toglie la scelta a mano
  const usaDispositivo = useCallback(async () => {
    const c = await dispositivo()
    if (!c) return false
    scrivi(localStorage, LS_SCELTA, null)
    setManuale(false); setPos({ c, nome: '', fonte: 'gps' }); setPronta(true)
    const nome = await nomeDa(c, lang)
    if (nome) setPos(p => (p.fonte === 'gps' ? { ...p, nome } : p))
    return true
  }, [lang])
  const automatica = useCallback(() => { scrivi(localStorage, LS_SCELTA, null); setGiro(g => g + 1) }, [])

  return { pos, pronta, manuale, scegli, scegliTesto, usaDispositivo, automatica }
}
