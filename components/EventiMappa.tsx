'use client'
import { useEffect, useRef } from 'react'
import 'leaflet/dist/leaflet.css'
import type { Evento } from '@/lib/eventi'
import type { Lang } from '@/lib/i18n'
import { TE, LOCALE, eventoPathL, nomeCitta, nomePaese } from '@/lib/eventi-i18n'

// Mappa eventi con Leaflet + tile OpenStreetMap (nessuna chiave API).
// Un marker per evento con coordinate; pin verde (evento) / oro (Media Partner).
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const dataBreve = (e: Evento, lang: Lang) => e.date ? new Date(e.date + 'T00:00:00').toLocaleDateString(LOCALE[lang], { weekday: 'short', day: '2-digit', month: 'short' }) : ''

export default function EventiMappa({ eventi, lang = 'it' }: { eventi: Evento[]; lang?: Lang }) {
  const t = TE[lang]
  const boxRef = useRef<HTMLDivElement>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const ctx = useRef<{ L: any; map: any; layer: any } | null>(null)

  // init una sola volta
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const L = (await import('leaflet')).default
      if (cancelled || !boxRef.current || ctx.current) return
      const map = L.map(boxRef.current, { scrollWheelZoom: false }).setView([46.8, 8.2], 7)
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>', maxZoom: 18,
      }).addTo(map)
      ctx.current = { L, map, layer: L.layerGroup().addTo(map) }
      render()
    })()
    return () => { cancelled = true; if (ctx.current) { ctx.current.map.remove(); ctx.current = null } }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // aggiorna i marker quando cambiano gli eventi filtrati
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { render() }, [eventi])

  function render() {
    const c = ctx.current
    if (!c) return
    const { L, map, layer } = c
    layer.clearLayers()
    const pts = eventi.filter(e => e.lat != null && e.lng != null)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const ms: any[] = []
    for (const e of pts) {
      const color = e.mediaPartner ? '#d4a017' : '#0e8a55'
      const icon = L.divIcon({
        className: '',
        html: `<div style="width:18px;height:18px;background:${color};border:2px solid #fff;border-radius:50%;box-shadow:0 1px 4px rgba(0,0,0,.45)"></div>`,
        iconSize: [18, 18], iconAnchor: [9, 9], popupAnchor: [0, -10],
      })
      const m = L.marker([e.lat, e.lng], { icon }).bindPopup(
        `<div style="min-width:150px;font-family:system-ui,sans-serif">`
        + `<strong style="font-size:14px;color:#131313">${esc(e.title)}</strong><br>`
        + `<span style="color:#0a7343;font-weight:600;font-size:12px">${dataBreve(e, lang)}</span><br>`
        + `<span style="color:#555;font-size:12px">${esc([e.venue, nomeCitta(e.city, lang), nomePaese(e.country, lang)].filter(Boolean).join(', '))}</span><br>`
        + `<a href="${eventoPathL(e.slug, lang)}" style="color:#0e8a55;font-weight:700;font-size:12px;text-decoration:none">${esc(t.dettagli)} &rarr;</a>`
        + `</div>`)
      layer.addLayer(m)
      ms.push(m)
    }
    if (ms.length) map.fitBounds(L.featureGroup(ms).getBounds().pad(0.15))
    setTimeout(() => map.invalidateSize(), 60)
  }

  return (
    <div className="mt-5">
      <div ref={boxRef} className="w-full h-[560px] rounded-2xl overflow-hidden border border-line" style={{ zIndex: 0 }} />
      <p className="text-adlabel text-[12px] mt-2">{t.mappaNota}</p>
    </div>
  )
}
