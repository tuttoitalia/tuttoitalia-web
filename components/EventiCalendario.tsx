'use client'
import { useMemo, useState } from 'react'
import Link from 'next/link'
import { fmtData } from '@/lib/i18n'
import type { Evento } from '@/lib/eventi'

// Grafica ispirata al Calendario Eventi di concorsi.tuttoitalia.ch:
// hero verde + ricerca + chip filtro (categoria/città/paese) + toggle vista lista/griglia,
// stile gold per i Media Partner. Filtri interattivi lato client.

const eventoPath = (slug: string) => `/eventi/${slug}/`
const plain = (html: string | null, max = 170) => {
  if (!html) return ''
  const t = html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim()
  return t.length > max ? t.slice(0, max - 1).trimEnd() + '…' : t
}
const dataLunga = (e: Evento) => {
  const s = fmtData(e.date, 'it')
  if (!e.dateISO && !e.date) return s
  const d = new Date((e.dateISO || e.date) as string)
  const giorno = d.toLocaleDateString('it-IT', { weekday: 'long' })
  return `${giorno.charAt(0).toUpperCase() + giorno.slice(1)} ${s}`
}
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre']

export default function EventiCalendario({ eventi }: { eventi: Evento[] }) {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<string | null>(null)
  const [city, setCity] = useState<string | null>(null)
  const [paese, setPaese] = useState<string | null>(null)
  const [vista, setVista] = useState<'lista' | 'griglia'>('lista')

  const conteggio = (key: keyof Evento) => {
    const m = new Map<string, number>()
    for (const e of eventi) { const v = e[key] as string | null; if (v) m.set(v, (m.get(v) || 0) + 1) }
    return [...m.entries()].sort((a, b) => b[1] - a[1])
  }
  const categorie = useMemo(() => conteggio('category'), [eventi])
  const citta = useMemo(() => conteggio('city').slice(0, 12), [eventi])
  const paesi = useMemo(() => conteggio('country').filter(([, n]) => n >= 2), [eventi])

  const filtrati = useMemo(() => {
    const s = q.trim().toLowerCase()
    return eventi.filter(e => {
      if (cat && e.category !== cat) return false
      if (city && e.city !== city) return false
      if (paese && e.country !== paese) return false
      if (s && !`${e.title} ${e.city || ''} ${e.venue || ''} ${e.category || ''} ${e.country || ''}`.toLowerCase().includes(s)) return false
      return true
    })
  }, [eventi, q, cat, city, paese])

  const mesi = useMemo(() => {
    const g = new Map<string, Evento[]>()
    for (const e of filtrati) { const k = (e.date || '0000-00').slice(0, 7); if (!g.has(k)) g.set(k, []); g.get(k)!.push(e) }
    return [...g.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([k, ev]) => {
      const [y, mm] = k.split('-')
      return { k, label: `${(MESI[Number(mm) - 1] || '').replace(/^./, c => c.toUpperCase())} ${y}`, ev }
    })
  }, [filtrati])

  const chip = (attivo: boolean) =>
    `text-[13px] leading-none rounded-full px-3.5 py-2 transition-colors whitespace-nowrap ${
      attivo ? 'bg-white text-[#0a7343] font-semibold shadow-sm' : 'bg-white/15 text-white hover:bg-white/25'}`

  return (
    <div>
      {/* ===== HERO VERDE ===== */}
      <div className="bg-gradient-to-b from-[#1aa06a] to-[#0a7343] text-white">
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8 pt-9 pb-7">
          <h1 className="font-cooper font-bold text-[32px] sm:text-[46px] leading-[1.1] tracking-[-.02em]">
            Eventi Italiani in Svizzera
          </h1>
          <p className="text-white/85 text-[16px] sm:text-[18px] mt-2">
            Scopri concerti, spettacoli, feste e festival della comunità italiana
          </p>

          <div className="mt-6 relative">
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0a7343]" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Cerca per nome, città, artista…" aria-label="Cerca eventi"
              className="w-full rounded-full bg-white text-ink placeholder:text-adlabel py-3.5 pl-12 pr-4 text-[15px] outline-none focus:ring-2 focus:ring-white/60" />
          </div>

          {/* categorie */}
          <div className="mt-4 flex flex-wrap gap-2">
            <button className={chip(!cat)} onClick={() => setCat(null)}>Tutte le categorie</button>
            {categorie.map(([c, n]) => (
              <button key={c} className={chip(cat === c)} onClick={() => setCat(cat === c ? null : c)}>{c}{cat === c ? ' ✕' : ` (${n})`}</button>
            ))}
          </div>
          {/* città */}
          <div className="mt-2 flex flex-wrap gap-2">
            {citta.map(([c, n]) => (
              <button key={c} className={chip(city === c)} onClick={() => setCity(city === c ? null : c)}>{c}{city === c ? ' ✕' : ` (${n})`}</button>
            ))}
          </div>
          {/* paese */}
          <div className="mt-2 flex flex-wrap gap-2 items-center">
            <span className="text-white/70 text-[12px] uppercase tracking-wide mr-1">Paese:</span>
            <button className={chip(!paese)} onClick={() => setPaese(null)}>Tutti i paesi</button>
            {paesi.map(([c, n]) => (
              <button key={c} className={chip(paese === c)} onClick={() => setPaese(paese === c ? null : c)}>{c}{paese === c ? ' ✕' : ` (${n})`}</button>
            ))}
          </div>
        </div>
      </div>

      {/* ===== LISTA ===== */}
      <div className="max-w-[1180px] mx-auto px-5 sm:px-8 py-8">
        <div className="flex items-center justify-between gap-4 mb-1">
          <h2 className="font-cooper font-bold text-ink text-[22px]">
            Eventi in programma <span className="text-adlabel font-sans font-normal text-[16px]">({filtrati.length} appuntament{filtrati.length === 1 ? 'o' : 'i'})</span>
          </h2>
          {/* toggle vista */}
          <div className="flex-none flex rounded-full border border-line overflow-hidden">
            <button aria-label="Vista lista" onClick={() => setVista('lista')} className={`px-3 py-2 ${vista === 'lista' ? 'bg-[#0e8a55] text-white' : 'bg-white text-adlabel hover:text-ink'}`}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" /></svg>
            </button>
            <button aria-label="Vista griglia" onClick={() => setVista('griglia')} className={`px-3 py-2 ${vista === 'griglia' ? 'bg-[#0e8a55] text-white' : 'bg-white text-adlabel hover:text-ink'}`}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg>
            </button>
          </div>
        </div>

        {filtrati.length === 0 ? (
          <p className="font-sans text-corpo py-14 text-center">Nessun evento trovato con questi filtri.</p>
        ) : mesi.map(m => (
          <section key={m.k} className="mt-6">
            <h3 className="font-cooper font-semibold text-ink text-[17px] border-b border-line pb-2 mb-4">{m.label}</h3>
            {vista === 'lista'
              ? <div className="space-y-4">{m.ev.map(e => <CardLista key={e.id} e={e} />)}</div>
              : <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">{m.ev.map(e => <CardGriglia key={e.id} e={e} />)}</div>}
          </section>
        ))}
      </div>
    </div>
  )
}

function BadgePoster({ e }: { e: Evento }) {
  if (e.soldOut) return <span className="absolute top-2 left-2 text-[10px] font-bold uppercase tracking-wide bg-ink text-white px-2 py-0.5 rounded-full">Sold out</span>
  if (e.lastTickets) return <span className="absolute top-2 left-2 text-[10px] font-bold uppercase tracking-wide bg-[#b8860b] text-white px-2 py-0.5 rounded-full">Ultimi biglietti</span>
  return null
}
function Poster({ e, className }: { e: Evento; className: string }) {
  return e.image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={e.image} alt={e.title} loading="lazy" className={`${className} object-cover group-hover:scale-105 transition-transform duration-300`} />
  ) : (
    <div className={`${className} bg-night flex items-center justify-center px-3`}>
      <span className="font-cooper text-white/85 text-[15px] text-center leading-tight">{e.title}</span>
    </div>
  )
}

function CardLista({ e }: { e: Evento }) {
  const gold = e.mediaPartner
  return (
    <article className={`rounded-2xl p-4 sm:p-5 ${gold ? 'border-2 border-[#d4a017] bg-[#fffdf4]' : 'border border-line bg-white'}`}>
      {gold && <div className="mb-3"><span className="inline-block text-[11px] font-bold uppercase tracking-wide text-[#8a6400] bg-[#f6e5b0] rounded-full px-3 py-1">Official Media Partner</span></div>}
      <div className="flex flex-col sm:flex-row gap-4 sm:gap-5">
        <Link href={eventoPath(e.slug)} className="block w-full sm:w-[190px] h-[190px] flex-none rounded-xl overflow-hidden relative group bg-line">
          <Poster e={e} className="w-full h-full" /><BadgePoster e={e} />
        </Link>
        <div className="min-w-0 flex-1">
          {e.category && <span className="inline-block text-[11px] font-semibold uppercase tracking-wide text-[#0a7343] mb-1">{e.category}</span>}
          <h4 className="font-cooper font-bold text-ink text-[21px] sm:text-[24px] leading-[1.15]"><Link href={eventoPath(e.slug)} className="hover:text-[#0a7343] transition-colors">{e.title}</Link></h4>
          <div className="font-sans font-semibold text-ink text-[15px] mt-1.5">{dataLunga(e)}{e.time ? `, ore ${e.time}` : ''}</div>
          <div className="font-sans text-corpo text-[14px] mt-0.5">{[e.venue, e.city, e.country].filter(Boolean).join(', ')}</div>
          {e.description && <p className="font-sans text-corpo text-[14px] leading-[22px] mt-2">{plain(e.description)}</p>}
          <Link href={eventoPath(e.slug)} className={`inline-flex items-center gap-1.5 mt-3 rounded-full font-semibold text-[14px] px-5 py-2.5 text-white transition-colors ${gold ? 'bg-[#d4a017] hover:bg-[#b8890f]' : 'bg-[#0e8a55] hover:bg-[#0a7343]'}`}>
            Scopri di più
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </Link>
        </div>
      </div>
    </article>
  )
}

function CardGriglia({ e }: { e: Evento }) {
  const gold = e.mediaPartner
  return (
    <Link href={eventoPath(e.slug)} className={`group flex flex-col rounded-2xl overflow-hidden transition-shadow hover:shadow-lg ${gold ? 'border-2 border-[#d4a017] bg-[#fffdf4]' : 'border border-line bg-white'}`}>
      <div className="relative w-full h-[170px] overflow-hidden bg-line">
        <Poster e={e} className="w-full h-full" /><BadgePoster e={e} />
        {gold && <span className="absolute top-2 right-2 text-[10px] font-bold uppercase tracking-wide bg-[#d4a017] text-white px-2 py-0.5 rounded-full">Media Partner</span>}
      </div>
      <div className="p-4 flex-1 flex flex-col">
        {e.category && <span className="inline-block text-[11px] font-semibold uppercase tracking-wide text-[#0a7343] mb-1">{e.category}</span>}
        <h4 className="font-cooper font-bold text-ink text-[17px] leading-[1.2] group-hover:text-[#0a7343] transition-colors">{e.title}</h4>
        <div className="font-sans font-semibold text-ink text-[13px] mt-1.5">{dataLunga(e)}</div>
        <div className="font-sans text-corpo text-[13px] mt-0.5">{[e.city, e.country].filter(Boolean).join(', ')}</div>
      </div>
    </Link>
  )
}
