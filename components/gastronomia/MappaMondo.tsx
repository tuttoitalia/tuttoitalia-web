'use client'
import { useEffect, useRef, useState } from 'react'
import 'leaflet/dist/leaflet.css'
import type { Ristorante } from '@/lib/ristoranti-mondo'

// Mappa mondiale dei locali italiani (/gastronomia/mappa). Stesso stile della cartina eventi
// (components/EventiMappa.tsx): tile Esri grigie senza chiave API, tema notte del sito.
// Un puntino rosso per locale; clic sul puntino o sul nome nell'elenco: si apre la scheda.
const TILE_GIORNO = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}'
const TILE_NOTTE = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}'
const notte = () => typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme') === 'dark'
const esc = (s: string) => s.replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]!))

export default function MappaMondo({ locali }: { locali: Ristorante[] }) {
  const boxRef = useRef<HTMLDivElement>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const ctx = useRef<{ L: any; map: any; layer: any; tile: any } | null>(null)
  const [scuro, setScuro] = useState(false)
  const [sel, setSel] = useState<Ristorante | null>(null)

  useEffect(() => {
    setScuro(notte())
    const mo = new MutationObserver(() => setScuro(notte()))
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => mo.disconnect()
  }, [])

  useEffect(() => {
    let cancelled = false
    let ro: ResizeObserver | null = null
    ;(async () => {
      const L = (await import('leaflet')).default
      if (cancelled || !boxRef.current || ctx.current) return
      const map = L.map(boxRef.current, { scrollWheelZoom: false, minZoom: 2, worldCopyJump: true })
      ctx.current = { L, map, layer: L.layerGroup().addTo(map), tile: null }
      disegnaRef.current()
      const b = L.latLngBounds(locali.map(l => [l.lat, l.lng] as [number, number])).pad(0.15)
      map.fitBounds(b, { maxZoom: 6 })
      ro = new ResizeObserver(() => map.invalidateSize())
      ro.observe(boxRef.current)
    })()
    return () => { cancelled = true; ro?.disconnect(); if (ctx.current) { ctx.current.map.remove(); ctx.current = null } }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { disegna() }, [scuro, sel])

  function disegna() {
    const c = ctx.current
    if (!c) return
    const { L, map, layer } = c
    if (c.tile) map.removeLayer(c.tile)
    c.tile = L.tileLayer(scuro ? TILE_NOTTE : TILE_GIORNO, { maxZoom: 16, attribution: '&copy; Esri' }).addTo(map)
    layer.clearLayers()
    const ombra = scuro ? 'rgba(0,0,0,.5)' : 'rgba(255,255,255,.95)'
    for (const l of locali) {
      const attivo = sel === l, r = attivo ? 22 : 14
      const m = L.marker([l.lat, l.lng], {
        title: `${l.nome} · ${l.citta}`, zIndexOffset: attivo ? 2000 : 0,
        icon: L.divIcon({
          className: '', iconSize: [r, r], iconAnchor: [r / 2, r / 2],
          html: `<div aria-label="${esc(l.nome)}" style="width:${r}px;height:${r}px;border-radius:50%;background:${scuro ? '#ffffff' : '#c8102e'};box-shadow:0 0 0 3px ${ombra},0 3px 8px rgba(0,0,0,.25);cursor:pointer"></div>`,
        }),
      })
      m.on('click', () => setSel(l))
      layer.addLayer(m)
    }
  }
  const disegnaRef = useRef(disegna)
  disegnaRef.current = disegna

  function scegli(l: Ristorante) {
    setSel(l)
    ctx.current?.map.flyTo([l.lat, l.lng], Math.max(ctx.current.map.getZoom(), 9), { duration: 0.8 })
  }

  const paesi = [...new Set(locali.map(l => l.paese))].sort((a, b) => (a === 'Italia' ? -1 : b === 'Italia' ? 1 : a.localeCompare(b, 'it')))

  return (
    <div className="mt-5 grid lg:grid-cols-[minmax(0,1fr)_340px] rounded-[22px] overflow-hidden border border-line bg-card">
      <div ref={boxRef} className={`w-full h-[320px] lg:h-[620px] ${scuro ? 'bg-[#1b1d22]' : 'bg-[#e9e9e9]'}`} style={{ zIndex: 0 }} />
      <div className="border-t lg:border-t-0 lg:border-l border-line flex flex-col lg:max-h-[620px]">
        {sel && (
          <div className="px-5 pt-5 pb-4 border-b border-line">
            <p className="font-sans font-bold text-[10.5px] tracking-[.12em] uppercase text-meta">{sel.citta} · {sel.paese}</p>
            <b className="block font-cooper font-bold text-ink text-[21px] leading-tight mt-1">{sel.nome}</b>
            <p className="font-sans text-[14px] text-corpo mt-1">Chef: {sel.chef}{sel.nota ? ` · ${sel.nota}` : ''}</p>
            {sel.sito && <a href={sel.sito} target="_blank" rel="noopener noreferrer" className="inline-block mt-2 font-sans font-semibold text-[14px] text-primary hover:underline">Sito del locale</a>}
            <button onClick={() => setSel(null)} className="ml-4 font-sans text-[13px] text-meta hover:underline">Chiudi</button>
          </div>
        )}
        <div className="overflow-auto px-5 py-3 max-h-[420px] lg:max-h-none">
          {paesi.map(p => (
            <div key={p} className="mb-3">
              <h2 className="font-cooper font-bold text-[12px] tracking-[.12em] uppercase text-primary mt-2">{p}</h2>
              <ul className="divide-y divide-line">
                {locali.filter(l => l.paese === p).sort((a, b) => a.citta.localeCompare(b.citta, 'it')).map(l => (
                  <li key={l.nome}>
                    <button onClick={() => scegli(l)} className={`w-full text-left py-2 ${sel === l ? 'text-primary' : 'text-ink hover:text-primary'}`}>
                      <span className="block font-cooper font-semibold text-[16px] leading-[21px]">{l.nome}</span>
                      <span className="block font-sans text-[13px] text-corpo">{l.citta} · {l.chef}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
