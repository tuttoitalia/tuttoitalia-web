'use client'

// Indirizzo con i suggerimenti mentre si scrive (Cirano, 23.10.2026). Scelto un suggerimento,
// il modulo compila da solo via, numero civico, CAP e localita'.
//  - Svizzera e Liechtenstein: elenco ufficiale degli indirizzi della Confederazione
//    (api3.geo.admin.ch, SearchServer, origine «address»), gratuito e senza chiave;
//  - altri paesi: Photon (photon.komoot.io, dati OpenStreetMap), filtrato sul paese scelto.
// Si manda solo il testo scritto nel campo, dopo 3 lettere e una pausa di 300 ms.

import { useEffect, useId, useRef, useState } from 'react'
import type { TestiForm } from './testi'
import { conNomiUfficiali } from '@/lib/nomi-comuni'

export type Suggerimento = { via: string; civico: string; cap: string; luogo: string; etichetta: string }

const CODICE: Record<string, string> = { Svizzera: 'CH', Liechtenstein: 'LI', Italia: 'IT', Germania: 'DE', Francia: 'FR', Austria: 'AT' }

// "Fahrweidstrasse 12 <b>8951 Fahrweid</b>" -> via, civico, cap, luogo
function daGeoAdmin(label: string): Suggerimento | null {
  const t = label.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
  const m = t.match(/^(.*?)\s+(\d+[\w/.-]*)\s+(\d{4})\s+(.+)$/)
  if (!m) {
    const s = t.match(/^(.*?)\s+(\d{4})\s+(.+)$/)
    return s ? { via: s[1], civico: '', cap: s[2], luogo: s[3], etichetta: t } : null
  }
  return { via: m[1], civico: m[2], cap: m[3], luogo: m[4], etichetta: t }
}

async function cerca(testo: string, nazione: string, segnale: AbortSignal): Promise<Suggerimento[]> {
  const cc = CODICE[nazione]
  if (cc === 'CH' || cc === 'LI') {
    const u = `https://api3.geo.admin.ch/rest/services/api/SearchServer?type=locations&origins=address&limit=8&searchText=${encodeURIComponent(conNomiUfficiali(testo))}`
    const r = await fetch(u, { signal: segnale })
    if (!r.ok) return []
    const j = await r.json()
    return ((j?.results || []) as { attrs?: { label?: string } }[]).map(x => daGeoAdmin(x.attrs?.label || '')).filter((x): x is Suggerimento => !!x).slice(0, 6)
  }
  const u = `https://photon.komoot.io/api/?limit=8&lang=default&q=${encodeURIComponent(testo)}`
  const r = await fetch(u, { signal: segnale })
  if (!r.ok) return []
  const j = await r.json()
  type P = { properties?: { street?: string; name?: string; housenumber?: string; postcode?: string; city?: string; town?: string; village?: string; countrycode?: string } }
  return ((j?.features || []) as P[])
    .map(f => f.properties || {})
    .filter(p => (!cc || (p.countrycode || '').toUpperCase() === cc) && (p.street || p.name) && (p.city || p.town || p.village))
    .map(p => {
      const via = p.street || p.name || ''
      const luogo = p.city || p.town || p.village || ''
      return { via, civico: p.housenumber || '', cap: p.postcode || '', luogo, etichetta: [via, p.housenumber].filter(Boolean).join(' ') + `, ${[p.postcode, luogo].filter(Boolean).join(' ')}` }
    })
    .slice(0, 6)
}

type Props = {
  id: string
  valore: string
  nazione: string
  onChange: (v: string) => void
  onScegli: (s: Suggerimento) => void
  errore?: string
  maxLength: number
  T: TestiForm
}

export default function IndirizzoSuggerito({ id, valore, nazione, onChange, onScegli, errore, maxLength, T }: Props) {
  const [lista, setLista] = useState<Suggerimento[]>([])
  const [aperto, setAperto] = useState(false)
  const [attivo, setAttivo] = useState(-1)
  const [cerco, setCerco] = useState(false)
  const scritto = useRef(false) // si cerca solo dopo che la persona ha scritto, non al primo caricamento
  const listaId = useId()
  const errId = `${id}-e`

  useEffect(() => {
    if (!scritto.current) return
    const q = valore.trim()
    if (q.length < 3) { setLista([]); setAperto(false); return }
    const ctrl = new AbortController()
    const t = setTimeout(() => {
      setCerco(true)
      cerca(q, nazione, ctrl.signal)
        .then(l => { setLista(l); setAperto(l.length > 0); setAttivo(-1) })
        .catch(() => { /* rete assente o interrotta: si scrive a mano */ })
        .finally(() => setCerco(false))
    }, 300)
    return () => { clearTimeout(t); ctrl.abort() }
  }, [valore, nazione])

  const scegli = (s: Suggerimento) => {
    scritto.current = false
    onScegli(s)
    setAperto(false)
    setLista([])
  }

  return (
    <div className="relative">
      <label htmlFor={id} className="conc-label">{T.indirizzo}<span aria-hidden="true"> *</span></label>
      <input id={id} name="indirizzo" data-campo="indirizzo" className="conc-campo mt-1" value={valore} maxLength={maxLength}
        autoComplete="address-line1" role="combobox" aria-autocomplete="list" aria-expanded={aperto} aria-controls={listaId}
        aria-activedescendant={aperto && attivo >= 0 ? `${listaId}-${attivo}` : undefined}
        aria-required="true" aria-invalid={errore ? true : undefined} aria-describedby={errore ? errId : undefined}
        onChange={e => { scritto.current = true; onChange(e.target.value) }}
        onBlur={() => setTimeout(() => setAperto(false), 150)}
        onFocus={() => { if (lista.length) setAperto(true) }}
        onKeyDown={e => {
          if (!aperto || !lista.length) return
          if (e.key === 'ArrowDown') { e.preventDefault(); setAttivo(a => (a + 1) % lista.length) }
          else if (e.key === 'ArrowUp') { e.preventDefault(); setAttivo(a => (a <= 0 ? lista.length - 1 : a - 1)) }
          else if (e.key === 'Enter' && attivo >= 0) { e.preventDefault(); scegli(lista[attivo]) }
          else if (e.key === 'Escape') setAperto(false)
        }} />
      {cerco && <p className="conc-aiuto" aria-live="polite">{T.indCerco}</p>}
      {aperto && lista.length > 0 && (
        <ul id={listaId} role="listbox" aria-label={T.indSuggerimenti}
          className="absolute left-0 right-0 z-30 mt-1 max-h-72 overflow-auto rounded-xl border border-line bg-card p-1 shadow-lg">
          {lista.map((s, i) => (
            <li key={s.etichetta + i} id={`${listaId}-${i}`} role="option" aria-selected={i === attivo}
              onMouseDown={e => { e.preventDefault(); scegli(s) }}
              className={`cursor-pointer rounded-lg px-3 py-2.5 font-sans text-[15px] leading-5 text-ink ${i === attivo ? 'bg-line/60' : 'hover:bg-line/40'}`}>
              {s.etichetta}
            </li>
          ))}
        </ul>
      )}
      {errore && <p id={errId} className="conc-err">{errore}</p>}
    </div>
  )
}
