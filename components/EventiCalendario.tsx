'use client'
import { useMemo, useState } from 'react'
import Link from 'next/link'
import { fmtData } from '@/lib/i18n'
import type { Evento } from '@/lib/eventi'

// Grafica ispirata al Calendario Eventi di concorsi.tuttoitalia.ch:
// hero verde + ricerca + chip filtro (categoria/città) + card orizzontali,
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

  const categorie = useMemo(() => {
    const m = new Map<string, number>()
    for (const e of eventi) if (e.category) m.set(e.category, (m.get(e.category) || 0) + 1)
    return [...m.entries()].sort((a, b) => b[1] - a[1])
  }, [eventi])

  const citta = useMemo(() => {
    const m = new Map<string, number>()
    for (const e of eventi) if (e.city) m.set(e.city, (m.get(e.city) || 0) + 1)
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12)
  }, [eventi])

  const filtrati = useMemo(() => {
    const s = q.trim().toLowerCase()
    return eventi.filter(e => {
      if (cat && e.category !== cat) return false
      if (city && e.city !== city) return false
      if (s) {
        const hay = `${e.title} ${e.city || ''} ${e.venue || ''} ${e.category || ''}`.toLowerCase()
        if (!hay.includes(s)) return false
      }
      return true
    })
  }, [eventi, q, cat, city])

  const mesi = useMemo(() => {
    const g = new Map<string, Evento[]>()
    for (const e of filtrati) {
      const k = (e.date || '0000-00').slice(0, 7)
      if (!g.has(k)) g.set(k, [])
      g.get(k)!.push(e)
    }
    return [...g.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([k, ev]) => {
      const [y, mm] = k.split('-')
      const label = `${(MESI[Number(mm) - 1] || '').replace(/^./, c => c.toUpperCase())} ${y}`
      return { k, label, ev }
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

          {/* ricerca */}
          <div className="mt-6 relative">
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0a7343]" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
            <input
              value={q} onChange={e => setQ(e.target.value)}
              placeholder="Cerca per nome, città, artista…"
              className="w-full rounded-full bg-white text-ink placeholder:text-adlabel py-3.5 pl-12 pr-4 text-[15px] outline-none focus:ring-2 focus:ring-white/60"
              aria-label="Cerca eventi"
            />
          </div>

          {/* chip filtro */}
          <div className="mt-4 flex flex-wrap gap-2">
            <button className={chip(!cat && !city)} onClick={() => { setCat(null); setCity(null) }}>Tutti</button>
            {categorie.map(([c, n]) => (
              <button key={c} className={chip(cat === c)} onClick={() => setCat(cat === c ? null : c)}>
                {c}{cat === c ? ' ✕' : ` (${n})`}
              </button>
            ))}
            {citta.map(([c, n]) => (
              <button key={c} className={chip(city === c)} onClick={() => setCity(city === c ? null : c)}>
                {c}{city === c ? ' ✕' : ` (${n})`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ===== LISTA ===== */}
      <div className="max-w-[1180px] mx-auto px-5 sm:px-8 py-8">
        <h2 className="font-cooper font-bold text-ink text-[22px] mb-1">
          Eventi in programma <span className="text-adlabel font-sans font-normal text-[16px]">({filtrati.length} appuntament{filtrati.length === 1 ? 'o' : 'i'})</span>
        </h2>

        {filtrati.length === 0 ? (
          <p className="font-sans text-corpo py-14 text-center">Nessun evento trovato con questi filtri.</p>
        ) : mesi.map(m => (
          <section key={m.k} className="mt-6">
            <h3 className="font-cooper font-semibold text-ink text-[17px] border-b border-line pb-2 mb-4">{m.label}</h3>
            <div className="space-y-4">
              {m.ev.map(e => <CardEvento key={e.id} e={e} />)}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}

function CardEvento({ e }: { e: Evento }) {
  const gold = e.mediaPartner
  return (
    <article className={`rounded-2xl p-4 sm:p-5 ${gold ? 'border-2 border-[#d4a017] bg-[#fffdf4]' : 'border border-line bg-white'}`}>
      {gold && (
        <div className="mb-3">
          <span className="inline-block text-[11px] font-bold uppercase tracking-wide text-[#8a6400] bg-[#f6e5b0] rounded-full px-3 py-1">
            Official Media Partner
          </span>
        </div>
      )}
      <div className="flex flex-col sm:flex-row gap-4 sm:gap-5">
        {/* poster */}
        <Link href={eventoPath(e.slug)} className="block w-full sm:w-[190px] h-[190px] flex-none rounded-xl overflow-hidden relative group bg-line">
          {e.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={e.image} alt={e.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          ) : (
            <div className="w-full h-full bg-night flex items-center justify-center px-3">
              <span className="font-cooper text-white/85 text-[15px] text-center leading-tight">{e.title}</span>
            </div>
          )}
          {e.soldOut
            ? <span className="absolute top-2 left-2 text-[10px] font-bold uppercase tracking-wide bg-ink text-white px-2 py-0.5 rounded-full">Sold out</span>
            : e.lastTickets && <span className="absolute top-2 left-2 text-[10px] font-bold uppercase tracking-wide bg-[#b8860b] text-white px-2 py-0.5 rounded-full">Ultimi biglietti</span>}
        </Link>

        {/* dettagli */}
        <div className="min-w-0 flex-1">
          {e.category && <span className="inline-block text-[11px] font-semibold uppercase tracking-wide text-[#0a7343] mb-1">{e.category}</span>}
          <h4 className="font-cooper font-bold text-ink text-[21px] sm:text-[24px] leading-[1.15]">
            <Link href={eventoPath(e.slug)} className="hover:text-[#0a7343] transition-colors">{e.title}</Link>
          </h4>
          <div className="font-sans font-semibold text-ink text-[15px] mt-1.5">{dataLunga(e)}{e.time ? `, ore ${e.time}` : ''}</div>
          <div className="font-sans text-corpo text-[14px] mt-0.5">{[e.venue, e.city, e.country].filter(Boolean).join(', ')}</div>
          {e.description && <p className="font-sans text-corpo text-[14px] leading-[22px] mt-2">{plain(e.description)}</p>}
          <Link
            href={eventoPath(e.slug)}
            className={`inline-flex items-center gap-1.5 mt-3 rounded-full font-semibold text-[14px] px-5 py-2.5 text-white transition-colors ${
              gold ? 'bg-[#d4a017] hover:bg-[#b8890f]' : 'bg-[#0e8a55] hover:bg-[#0a7343]'}`}
          >
            Scopri di più
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </Link>
        </div>
      </div>
    </article>
  )
}
