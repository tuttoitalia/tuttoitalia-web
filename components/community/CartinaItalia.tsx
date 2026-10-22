'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'

// Cartine degli annunci, disegnate dalle regioni di public/italia-regioni.svg (simplemaps,
// licenza libera, la stessa della guida Turismo). Il file e' in proiezione di Mercatore:
// le costanti sotto vengono dai suoi tre punti di riferimento e trasformano lat/lon in x/y.
type Regione = { d: string; nome: string }
let cache: Promise<Regione[]> | null = null
function regioni(): Promise<Regione[]> {
  if (!cache) {
    cache = fetch('/italia-regioni.svg').then(r => r.text()).then(txt => {
      const doc = new DOMParser().parseFromString(txt, 'image/svg+xml')
      return Array.from(doc.querySelectorAll('path[name]')).map(p => ({ d: p.getAttribute('d') || '', nome: p.getAttribute('name') || '' }))
    }).catch(() => { cache = null; return [] })
  }
  return cache
}
function useRegioni() {
  const [r, setR] = useState<Regione[]>([])
  useEffect(() => { let vivo = true; regioni().then(x => vivo && setR(x)); return () => { vivo = false } }, [])
  return r
}

/** "Friuli Venezia Giulia" e "Friuli-Venezia Giulia" sono la stessa regione. */
export const chiaveRegione = (s: string | null | undefined) => (s || '').toLowerCase().replace(/[^a-z]/g, '')

const mer = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 180 / 2))
const AY = (95.1 - 912.6) / (mer(46.505) - mer(36.069)), BY = 912.6 - AY * mer(36.069)
const AX = (814.5 - 185.5) / (17.922 - 7.198), BX = 185.5 - AX * 7.198
const proietta = (lat: number, lon: number) => ({ x: AX * lon + BX, y: AY * mer(lat) + BY })

/** Coordinate del paese da OpenStreetMap (Nominatim), una volta per sessione. */
export function useCoordinate(localita: string | null | undefined, regione: string | null | undefined, attivo: boolean) {
  const [c, setC] = useState<{ lat: number; lon: number } | null>(null)
  useEffect(() => {
    if (!attivo || !localita) return
    const chiave = `geo:${localita}|${regione || ''}`
    try { const s = sessionStorage.getItem(chiave); if (s) { setC(JSON.parse(s)); return } } catch { /* */ }
    let vivo = true
    const q = new URLSearchParams({ q: [localita, regione, 'Italia'].filter(Boolean).join(', '), format: 'json', limit: '1', countrycodes: 'it' })
    fetch(`https://nominatim.openstreetmap.org/search?${q}`, { headers: { 'Accept-Language': 'it' } })
      .then(r => r.json())
      .then((d: { lat: string; lon: string }[]) => {
        if (!vivo || !d?.[0]) return
        const v = { lat: Number(d[0].lat), lon: Number(d[0].lon) }
        setC(v)
        try { sessionStorage.setItem(chiave, JSON.stringify(v)) } catch { /* */ }
      })
      .catch(() => {})
    return () => { vivo = false }
  }, [localita, regione, attivo])
  return c
}

/** Italia intera: regioni con annunci in rosso chiaro, quella scelta in rosso pieno. */
export function CartinaRegioni({ conteggi, scelta, onScegli, etichetta }: {
  conteggi: Record<string, number>; scelta?: string | null; onScegli?: (nome: string) => void; etichetta: string
}) {
  const reg = useRegioni()
  if (!reg.length) return <div className="aspect-[720/880] rounded-xl bg-line/40" />
  return (
    <svg viewBox="150 60 720 880" role="img" aria-label={etichetta} className="w-full h-auto block">
      {reg.map(r => {
        const n = conteggi[chiaveRegione(r.nome)] || 0
        const sel = scelta && chiaveRegione(scelta) === chiaveRegione(r.nome)
        return (
          <path key={r.nome} d={r.d} onClick={n && onScegli ? () => onScegli(r.nome) : undefined}
            className={`stroke-page [stroke-width:1.2] transition-colors ${sel ? 'fill-primary' : n ? 'fill-primary/35 hover:fill-primary/70 cursor-pointer' : 'fill-line'}`}>
            <title>{n ? `${r.nome}: ${n}` : r.nome}</title>
          </path>
        )
      })}
    </svg>
  )
}

/** Zoom sulla regione dell'annuncio, con lo spillo sul paese se le coordinate sono note. */
export function CartinaZoom({ regione, localita, coord }: { regione: string; localita?: string | null; coord: { lat: number; lon: number } | null }) {
  const reg = useRegioni()
  const ref = useRef<SVGPathElement>(null)
  const [box, setBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null)
  const sua = reg.find(r => chiaveRegione(r.nome) === chiaveRegione(regione))
  // viewBox = riquadro della regione, allargato a 4:3 con un po' di margine
  useLayoutEffect(() => {
    if (!ref.current) return
    const b = ref.current.getBBox()
    let w = b.width * 1.3, h = b.height * 1.3
    if (w / h < 4 / 3) w = h * 4 / 3; else h = w * 3 / 4
    setBox({ x: b.x + b.width / 2 - w / 2, y: b.y + b.height / 2 - h / 2, w, h })
  }, [sua])
  if (!sua) return null
  const p = coord ? proietta(coord.lat, coord.lon) : null
  const s = box ? box.w / 270 : 1   // scala di spillo e scritte rispetto alla cartina di riferimento
  return (
    <svg viewBox={box ? `${box.x} ${box.y} ${box.w} ${box.h}` : '150 60 720 880'} role="img" aria-label={[localita, regione].filter(Boolean).join(', ')}
      className="w-full h-auto block bg-[#dbe9f2] dark:bg-[#1c2a35]">
      {reg.map(r => r === sua
        ? <path key={r.nome} ref={ref} d={r.d} className="fill-[#fbf2e4] dark:fill-[#3a3326] stroke-primary" style={{ strokeWidth: 1.1 * s }} />
        : <path key={r.nome} d={r.d} className="fill-[#f1eee7] dark:fill-[#2a2d33] stroke-[#cfc8ba] dark:stroke-[#3d4048]" style={{ strokeWidth: 0.7 * s }} />)}
      {box && (
        <text x={box.x + 10 * s} y={box.y + 16 * s} className="fill-primary font-cooper font-bold" style={{ fontSize: 9 * s, letterSpacing: '.2em' }}>{regione.toUpperCase()}</text>
      )}
      {p && (
        <g>
          <circle cx={p.x} cy={p.y} r={15 * s} className="fill-primary/20" />
          <path d={`M${p.x} ${p.y} l${-7 * s} ${-14 * s} a${8 * s} ${8 * s} 0 1 1 ${14 * s} 0 z`} className="fill-primary stroke-white" style={{ strokeWidth: 1.4 * s }} />
          <circle cx={p.x} cy={p.y - 17 * s} r={3 * s} className="fill-white" />
          {localita && (
            <text x={p.x + 12 * s} y={p.y + 4 * s} className="fill-ink font-cooper font-bold" style={{ fontSize: 10 * s, paintOrder: 'stroke', stroke: 'rgb(var(--bg))', strokeWidth: 3 * s }}>{localita}</text>
          )}
        </g>
      )}
    </svg>
  )
}

/** Italia piccola con il riquadro della regione: dice dove si trova lo zoom. */
export function CartinaContesto({ regione }: { regione: string }) {
  const reg = useRegioni()
  if (!reg.length) return null
  return (
    <svg viewBox="150 60 720 880" aria-hidden className="w-full h-auto block">
      {reg.map(r => (
        <path key={r.nome} d={r.d} className={`stroke-page [stroke-width:1.2] ${chiaveRegione(r.nome) === chiaveRegione(regione) ? 'fill-primary' : 'fill-line'}`} />
      ))}
    </svg>
  )
}
