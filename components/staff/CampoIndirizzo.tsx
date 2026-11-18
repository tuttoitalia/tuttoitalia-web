'use client'

import { useEffect, useRef, useState } from 'react'

// Campo «Via e numero» con i suggerimenti dell'elenco ufficiale degli indirizzi svizzeri
// (swisstopo, api3.geo.admin.ch: gratuito, senza chiave). Scrivendo «Fahrweid…» escono le vie
// con NPA e località; scegliendone una si compilano via, NPA e luogo (Cirano, 18.11.2026).
// Se il servizio non risponde il campo resta un normale campo di testo.

export type IndirizzoScelto = { via: string; cap: string; citta: string }
type Voce = IndirizzoScelto & { senzaNumero: boolean }

const SERVIZIO = 'https://api3.geo.admin.ch/rest/services/api/SearchServer'

// etichetta del servizio: «Fahrweidstrasse 3 <b>8951 Fahrweid</b>»; «#» al posto del numero = la via intera
function leggi(label: string): Voce | null {
  const m = /^(.*?)\s*<b>\s*(\d{4})\s+(.*?)\s*<\/b>/.exec(label || '')
  if (!m) return null
  const senzaNumero = /\s#\s*$/.test(m[1])
  const via = m[1].replace(/\s#\s*$/, '').replace(/<[^>]+>/g, '').trim()
  if (!via) return null
  return { via, cap: m[2], citta: m[3].replace(/<[^>]+>/g, '').trim(), senzaNumero }
}

export default function CampoIndirizzo({ value, onChange, onScelta, className }: {
  value: string
  onChange: (v: string) => void
  onScelta: (i: IndirizzoScelto) => void
  className: string
}) {
  const [voci, setVoci] = useState<Voce[]>([])
  const [aperto, setAperto] = useState(false)
  const [attiva, setAttiva] = useState(-1)
  const cerca = useRef(false)          // si cerca solo dopo che la persona ha scritto, non al caricamento del profilo
  const campo = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const q = value.trim()
    if (!cerca.current || q.length < 3) { setVoci([]); return }
    const ctrl = new AbortController()
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`${SERVIZIO}?type=locations&origins=address&limit=8&sr=4326&searchText=${encodeURIComponent(q)}`, { signal: ctrl.signal })
        const d = await r.json() as { results?: { attrs?: { label?: string } }[] }
        const viste = new Set<string>()
        const nuove = (d.results ?? []).map(x => leggi(x.attrs?.label || '')).filter((x): x is Voce => {
          if (!x) return false
          const k = `${x.via}|${x.cap}|${x.citta}`.toLowerCase()
          if (viste.has(k)) return false
          viste.add(k); return true
        })
        setVoci(nuove); setAttiva(-1); setAperto(nuove.length > 0)
      } catch { /* servizio non raggiungibile o richiesta superata: nessun suggerimento */ }
    }, 220)
    return () => { clearTimeout(t); ctrl.abort() }
  }, [value])

  function scegli(v: Voce) {
    // la via intera, senza numero: si compila e si resta nel campo per aggiungere il numero
    onScelta({ via: v.senzaNumero ? `${v.via} ` : v.via, cap: v.cap, citta: v.citta })
    cerca.current = false
    setAperto(false); setVoci([])
    if (v.senzaNumero) campo.current?.focus()
  }

  return (
    <span className="relative block">
      <input ref={campo} value={value} className={className}
        autoComplete="off" role="combobox" aria-expanded={aperto} aria-autocomplete="list" aria-controls="suggerimenti-indirizzo"
        onChange={e => { cerca.current = true; onChange(e.target.value) }}
        onFocus={() => { if (voci.length) setAperto(true) }}
        onBlur={() => setAperto(false)}
        onKeyDown={e => {
          if (!aperto || !voci.length) return
          if (e.key === 'ArrowDown') { e.preventDefault(); setAttiva(a => (a + 1) % voci.length) }
          else if (e.key === 'ArrowUp') { e.preventDefault(); setAttiva(a => (a <= 0 ? voci.length - 1 : a - 1)) }
          else if (e.key === 'Enter' && attiva >= 0) { e.preventDefault(); scegli(voci[attiva]) }
          else if (e.key === 'Escape') setAperto(false)
        }} />
      {aperto && voci.length > 0 && (
        <span id="suggerimenti-indirizzo" role="listbox"
          className="absolute left-0 right-0 top-full z-30 mt-1 block max-h-[280px] overflow-y-auto rounded-[12px] border border-line bg-card shadow-lg">
          {voci.map((v, i) => (
            <span key={`${v.via}|${v.cap}|${v.citta}`} role="option" aria-selected={i === attiva}
              // mousedown e non click: il campo non deve perdere il fuoco prima della scelta
              onMouseDown={e => { e.preventDefault(); scegli(v) }}
              onMouseEnter={() => setAttiva(i)}
              className={`block cursor-pointer px-3.5 py-2.5 text-[15px] leading-snug text-ink ${i === attiva ? 'bg-primary/10' : ''}`}>
              <span className="font-semibold">{v.via}</span>
              <span className="text-corpo"> · {v.cap} {v.citta}</span>
            </span>
          ))}
        </span>
      )}
    </span>
  )
}
