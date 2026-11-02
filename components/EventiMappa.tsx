'use client'
import '@/lib/primo-del-mese'
import { useEffect, useMemo, useRef, useState } from 'react'
import 'leaflet/dist/leaflet.css'
import type { Evento } from '@/lib/eventi'
import type { Lang } from '@/lib/i18n'
import { LOCALE, eventoPathL, nomeCitta, nomePaese } from '@/lib/eventi-i18n'
import { imgProps } from '@/lib/img'
import { kmDalConfine } from '@/lib/confine-svizzera'

// Cartina degli eventi (scelta di Cirano, 20.10.2026): stile «Grigio e rosso» di giorno,
// «Notte» col tema scuro del sito. Tile Esri in grigio senza scritte (nessuna chiave API).
// - Una bolla per citta' col numero di eventi: rossa (bianca di notte), dorata se c'e' un
//   Media Partner. I nomi delle citta' li scriviamo noi.
// - Oltre confine, entro 50 km dalla Svizzera (Como, Mulhouse, Annecy, Costanza...): puntini
//   grigi. Sono date comode per chi abita in Svizzera, si vedono sempre anche coi filtri.
// - Clic su una bolla: a destra l'elenco degli eventi di quella citta'.

const KM_CONFINE = 50
const TILE_GIORNO = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}'
const TILE_NOTTE = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}'

const T: Record<Lang, { tutta: string; app: (n: number) => string; vicino: string; leg1: string; leg2: string; leg3: string; clic: string; tutti: string; nessuno: string }> = {
  it: { tutta: 'Tutti gli eventi sulla cartina', app: n => `${n} ${n === 1 ? 'appuntamento' : 'appuntamenti'}`, vicino: 'Oltre confine', leg1: 'Città con eventi (il numero dice quanti)', leg2: 'C’è un Media Partner', leg3: 'Oltre confine, entro 50 km dalla Svizzera', clic: 'Clicca una bolla per vedere gli eventi di quella città.', tutti: 'Mostra tutti', nessuno: 'Nessun evento con posizione nota.' },
  de: { tutta: 'Alle Events auf der Karte', app: n => `${n} ${n === 1 ? 'Termin' : 'Termine'}`, vicino: 'Jenseits der Grenze', leg1: 'Städte mit Events (die Zahl sagt wie viele)', leg2: 'Mit Media Partner', leg3: 'Jenseits der Grenze, bis 50 km von der Schweiz', clic: 'Klicke auf eine Blase, um die Events dieser Stadt zu sehen.', tutti: 'Alle zeigen', nessuno: 'Keine Events mit bekanntem Ort.' },
  fr: { tutta: 'Tous les événements sur la carte', app: n => `${n} rendez-vous`, vicino: 'De l’autre côté de la frontière', leg1: 'Villes avec événements (le chiffre dit combien)', leg2: 'Avec un Media Partner', leg3: 'Au-delà de la frontière, à moins de 50 km de la Suisse', clic: 'Clique sur une bulle pour voir les événements de cette ville.', tutti: 'Tout afficher', nessuno: 'Aucun événement avec un lieu connu.' },
  en: { tutta: 'All events on the map', app: n => `${n} ${n === 1 ? 'event' : 'events'}`, vicino: 'Across the border', leg1: 'Cities with events (the number says how many)', leg2: 'With a Media Partner', leg3: 'Across the border, within 50 km of Switzerland', clic: 'Click a bubble to see the events in that city.', tutti: 'Show all', nessuno: 'No events with a known location.' },
}

type Gruppo = { chiave: string; nome: string; lat: number; lng: number; ev: Evento[]; mp: boolean; vicino: boolean }

function raggruppa(lista: Evento[], lang: Lang, vicino: boolean): Gruppo[] {
  const m = new Map<string, Gruppo>()
  for (const e of lista) {
    if (e.lat == null || e.lng == null) continue
    const nome = nomeCitta(e.city, lang) || e.venue || ''
    const k = (vicino ? 'v:' : 'c:') + nome.toLowerCase()
    const g = m.get(k) || { chiave: k, nome, lat: 0, lng: 0, ev: [], mp: false, vicino }
    g.ev.push(e); g.mp = g.mp || !!e.mediaPartner
    m.set(k, g)
  }
  for (const g of m.values()) {
    g.lat = g.ev.reduce((s, e) => s + (e.lat as number), 0) / g.ev.length
    g.lng = g.ev.reduce((s, e) => s + (e.lng as number), 0) / g.ev.length
  }
  return [...m.values()].sort((a, b) => b.ev.length - a.ev.length)
}

const notte = () => typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme') === 'dark'

export default function EventiMappa({ eventi, tutti, lang = 'it' }: { eventi: Evento[]; tutti?: Evento[]; lang?: Lang }) {
  const t = T[lang]
  const boxRef = useRef<HTMLDivElement>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const ctx = useRef<{ L: any; map: any; layer: any; tile: any } | null>(null)
  const [scuro, setScuro] = useState(false)
  const [sel, setSel] = useState<Gruppo | null>(null)

  const gruppi = useMemo(() => raggruppa(eventi, lang, false), [eventi, lang])
  // Oltre confine entro 50 km: dall'intero calendario, esclusi quelli gia' sulla cartina
  const vicini = useMemo(() => {
    const gia = new Set(eventi.map(e => e.id))
    const fuori = (tutti || []).filter(e => !gia.has(e.id) && e.country && e.country !== 'Svizzera'
      && e.lat != null && e.lng != null && kmDalConfine(e.lat as number, e.lng as number) <= KM_CONFINE)
    return raggruppa(fuori, lang, true)
  }, [eventi, tutti, lang])
  const conPosizione = useMemo(() => eventi.filter(e => e.lat != null && e.lng != null), [eventi])

  // tema del sito (luna): si segue anche quando cambia
  useEffect(() => {
    setScuro(notte())
    const mo = new MutationObserver(() => setScuro(notte()))
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => mo.disconnect()
  }, [])

  // true quando il visitatore ha spostato o zoomato la cartina: allora un ridimensionamento non
  // gli rifa' l'inquadratura
  const mossa = useRef(false)

  useEffect(() => {
    let cancelled = false
    let ro: ResizeObserver | null = null
    ;(async () => {
      const L = (await import('leaflet')).default
      if (cancelled || !boxRef.current || ctx.current) return
      const map = L.map(boxRef.current, { scrollWheelZoom: false, minZoom: 6 }).setView([46.8, 8.2], 8)
      ctx.current = { L, map, layer: L.layerGroup().addTo(map), tile: null }
      disegnaRef.current()
      // Il riquadro cambia altezza (230px sul telefono, 620px da lg in su) quando si gira il
      // telefono o si allarga la finestra: Leaflet va avvisato con invalidateSize, se no restano
      // zone grigie e i cluster escono dal centro. Finche' il visitatore non ha spostato o
      // zoomato la cartina si rifa' anche l'inquadratura sulla Svizzera.
      map.on('dragstart', () => { mossa.current = true })
      const box = boxRef.current
      box.addEventListener('wheel', () => { mossa.current = true }, { passive: true })
      box.addEventListener('dblclick', () => { mossa.current = true })
      box.addEventListener('touchstart', (e: TouchEvent) => { if (e.touches.length > 1) mossa.current = true }, { passive: true })
      map.getContainer().querySelector('.leaflet-control-zoom')?.addEventListener('click', () => { mossa.current = true })
      let ultima = ''
      ro = new ResizeObserver(([e]) => {
        const k = `${Math.round(e.contentRect.width)}x${Math.round(e.contentRect.height)}`
        if (k === ultima || !ctx.current) return
        ultima = k
        map.invalidateSize()
        if (!mossa.current) inquadraRef.current()
      })
      ro.observe(boxRef.current)
    })()
    return () => { cancelled = true; ro?.disconnect(); if (ctx.current) { ctx.current.map.remove(); ctx.current = null } }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { setSel(null); disegna(true) }, [gruppi, vicini])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { disegna(false) }, [scuro])

  function disegna(adatta = true) {
    const c = ctx.current
    if (!c) return
    const { L, map, layer } = c
    if (c.tile) map.removeLayer(c.tile)
    c.tile = L.tileLayer(scuro ? TILE_NOTTE : TILE_GIORNO, { maxZoom: 15, attribution: '&copy; Esri' }).addTo(map)
    const pane = map.getPanes().tilePane as HTMLElement
    pane.style.filter = scuro ? '' : 'grayscale(1) contrast(1.05)'
    layer.clearLayers()

    const ombra = scuro ? 'rgba(0,0,0,.45)' : 'rgba(255,255,255,.92)'
    const etich = (g: Gruppo, r: number, colore: string) => L.marker([g.lat, g.lng], {
      interactive: false, keyboard: false,
      icon: L.divIcon({
        className: '', iconSize: [0, 0], iconAnchor: [-r / 2 - 6, 8],
        html: `<span style="font:700 11.5px Inter,Arial,sans-serif;white-space:nowrap;color:${colore};text-shadow:${scuro ? '0 1px 3px #000' : '0 0 3px #fff,0 0 3px #fff,0 0 2px #fff'}">${g.nome.replace(/</g, '&lt;')}</span>`,
      }),
    })

    // puntini grigi oltre confine (sotto le bolle svizzere)
    for (const g of vicini) {
      const n = g.ev.length, r = n > 1 ? 22 : 14
      const m = L.marker([g.lat, g.lng], {
        title: `${g.nome} · ${t.app(n)}`,
        icon: L.divIcon({
          className: '', iconSize: [r, r], iconAnchor: [r / 2, r / 2],
          html: `<div style="width:${r}px;height:${r}px;border-radius:50%;background:${scuro ? '#6b6f78' : '#9a968d'};color:#fff;font:800 10.5px Inter,Arial,sans-serif;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 2px ${ombra};cursor:pointer">${n > 1 ? n : ''}</div>`,
        }),
      })
      m.on('click', () => setSel(g))
      layer.addLayer(m)
      if (n > 1) layer.addLayer(etich(g, r, scuro ? '#a9adb5' : '#6f6a60'))
    }

    const max = Math.max(1, ...gruppi.map(g => g.ev.length))
    for (const g of gruppi) {
      const n = g.ev.length, r = Math.round(24 + 18 * Math.sqrt(n / max))
      const [bg, fg] = g.mp ? ['#d9a520', '#2b1d00'] : scuro ? ['#ffffff', '#121212'] : ['#c8102e', '#ffffff']
      const m = L.marker([g.lat, g.lng], {
        title: `${g.nome} · ${t.app(n)}`, zIndexOffset: 1000 + n,
        icon: L.divIcon({
          className: '', iconSize: [r, r], iconAnchor: [r / 2, r / 2],
          html: `<div style="width:${r}px;height:${r}px;border-radius:50%;background:${bg};color:${fg};font:800 12px Inter,Arial,sans-serif;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 3px ${ombra},0 4px 10px rgba(0,0,0,.2);cursor:pointer">${n}</div>`,
        }),
      })
      m.on('click', () => setSel(g))
      layer.addLayer(m)
      if (n >= 2 || g.mp) layer.addLayer(etich(g, r, scuro ? '#ffffff' : '#121212'))
    }

    if (adatta) { mossa.current = false; inquadra() }
    setTimeout(() => map.invalidateSize(), 60)
  }

  function inquadra() {
    const c = ctx.current
    if (!c) return
    const { L, map } = c
    {
      // Con «Tutti» ci sono anche le date nelle Americhe: con minZoom 6 la cartina si centrava
      // nell'oceano fra i due continenti e non mostrava nulla (Cirano, 20.10.2026). Se ci sono
      // date in Europa si inquadra l'Europa; per vedere il resto si allontana con il «-».
      const tutti = gruppi.map(g => [g.lat, g.lng] as [number, number])
      const europa = tutti.filter(([la, lo]) => la > 34 && la < 72 && lo > -25 && lo < 45)
      const punti = europa.length ? europa : tutti
      if (punti.length) {
        const b = L.latLngBounds(punti).pad(0.12)
        const lontani = punti.length < tutti.length
        map.setMinZoom(2)   // prima: getBoundsZoom non scende sotto il minimo attuale
        if (!lontani) map.setMinZoom(Math.max(2, Math.min(6, map.getBoundsZoom(b))))
        map.fitBounds(b, { maxZoom: 10 })
      }
    }
  }

  // la mappa nasce dopo un import asincrono: deve usare i dati e il tema di ADESSO, non del primo render
  const disegnaRef = useRef(disegna)
  disegnaRef.current = disegna
  const inquadraRef = useRef(inquadra)
  inquadraRef.current = inquadra

  const lista = sel ? sel.ev : conPosizione
  const fmt = (d: string | null) => d ? new Date(d + 'T12:00:00Z').toLocaleDateString(LOCALE[lang], { timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' }) : ''

  return (
    <div className="mt-5">
      <div className="grid lg:grid-cols-[minmax(0,1fr)_340px] rounded-[22px] overflow-hidden border border-line bg-card">
        <div ref={boxRef} className={`w-full h-[230px] lg:h-[620px] ${scuro ? 'bg-[#1b1d22]' : 'bg-[#e9e9e9]'}`} style={{ zIndex: 0 }} />
        <div className="border-t lg:border-t-0 lg:border-l border-line flex flex-col lg:max-h-[620px]">
          <div className="px-5 pt-5 pb-3 border-b border-line">
            {sel?.vicino && <p className="font-sans font-bold text-[10.5px] tracking-[.12em] uppercase text-meta mb-1">{t.vicino}</p>}
            <b className="block font-sans font-extrabold text-ink text-[21px] tracking-[-.02em] leading-tight">{sel ? sel.nome : t.tutta}</b>
            <span className="font-sans text-[13px] text-meta">{t.app(lista.length)}</span>
            {sel && <button onClick={() => setSel(null)} className="ml-3 font-sans font-semibold text-[13px] text-[#0a7343] dark:text-[rgb(var(--ev-verde))] hover:underline">{t.tutti}</button>}
          </div>
          <div className="overflow-auto px-2.5 py-2 max-h-[420px] lg:max-h-none">
            {lista.length === 0 && <p className="font-sans text-[14px] text-corpo px-3 py-6">{t.nessuno}</p>}
            {lista.map(e => (
              <a key={e.id} href={eventoPathL(e.slug, lang)} className="grid grid-cols-[52px_minmax(0,1fr)] gap-3 p-2.5 rounded-[12px] hover:bg-[#f4f2ed] dark:hover:bg-white/5 transition-colors">
                <span className="block w-[52px] h-[64px] rounded-[9px] overflow-hidden bg-line">
                  {e.image && /* eslint-disable-next-line @next/next/no-img-element */
                    <img {...imgProps(e.image, '104px', [160, 240])} alt="" loading="lazy" className="w-full h-full object-cover" />}
                </span>
                <span className="min-w-0">
                  <span className={`block font-sans font-bold text-[10.5px] tracking-[.1em] uppercase ${e.mediaPartner ? 'text-[#8a6400] dark:text-[#e6b422]' : 'text-[#c8102e] dark:text-primary'}`}>
                    {e.mediaPartner ? `★ Media Partner · ${fmt(e.date)}` : fmt(e.date)}
                  </span>
                  <span className="block font-sans font-extrabold text-ink text-[15px] leading-[1.2] mt-0.5">{e.title}</span>
                  <span className="block font-sans text-[12.5px] text-meta mt-0.5">{[e.venue, nomeCitta(e.city, lang), e.country !== 'Svizzera' ? nomePaese(e.country, lang) : ''].filter(Boolean).join(' · ')}</span>
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-1.5 items-center font-sans text-[12.5px] text-meta mt-3">
        <span className="inline-flex items-center gap-1.5"><i className={`inline-block w-3 h-3 rounded-full ${scuro ? 'bg-white' : 'bg-[#c8102e]'}`} />{t.leg1}</span>
        <span className="inline-flex items-center gap-1.5"><i className="inline-block w-3 h-3 rounded-full bg-[#d9a520]" />{t.leg2}</span>
        {vicini.length > 0 && <span className="inline-flex items-center gap-1.5"><i className="inline-block w-3 h-3 rounded-full bg-[#9a968d]" />{t.leg3}</span>}
        <span>{t.clic}</span>
      </div>
    </div>
  )
}
