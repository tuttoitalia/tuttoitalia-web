'use client'

import '@/lib/primo-del-mese'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Lang } from '@/lib/i18n'
import { CalendarWidget } from '@/components/EventiCalendario'
import { eventiPathL, eventoPathL, nomeCitta } from '@/lib/eventi-i18n'
import { imgW } from '@/lib/img'

// Colonna destra della rubrica Eventi (sopra il banner): il calendario degli eventi (lo stesso
// widget di /eventi: un clic su un giorno apre /eventi?giorno=...), poi i prossimi 5 eventi con
// tuttoitalia Media Partner in forma sintetica e il link al calendario completo.
export type EventoAgenda = { id: string; slug: string; title: string; date: string | null; city: string | null; venue: string | null; image: string | null; mediaPartner: boolean }

const T: Record<Lang, { mp: string; concerti: string; date: string; locale: string; tutti: string }> = {
  it: { mp: 'Media Partner tuttoitalia', concerti: 'Concerti italiani in Svizzera', date: 'Date e biglietti', locale: 'it-CH', tutti: 'Tutti gli eventi del giorno' },
  de: { mp: 'Medienpartner tuttoitalia', concerti: 'Italienische Konzerte in der Schweiz', date: 'Daten und Tickets', locale: 'de-CH', tutti: 'Alle Events des Tages' },
  fr: { mp: 'Partenaire média tuttoitalia', concerti: 'Concerts italiens en Suisse', date: 'Dates et billets', locale: 'fr-CH', tutti: 'Tous les événements du jour' },
  en: { mp: 'tuttoitalia media partner', concerti: 'Italian concerts in Switzerland', date: 'Dates and tickets', locale: 'en-GB', tutti: 'All events of the day' },
}

export default function AgendaEventi({ eventi, lang }: { eventi: EventoAgenda[]; lang: Lang }) {
  const t = T[lang]
  const [oggi, setOggi] = useState<string | null>(null)
  const [mese, setMese] = useState((eventi[0]?.date || new Date().toISOString()).slice(0, 7))
  useEffect(() => { const d = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' }); setOggi(d); setMese(d.slice(0, 7)) }, [])
  const giorni = useMemo(() => new Set(eventi.map(e => e.date).filter((d): d is string => !!d)), [eventi])
  const mp = eventi.filter(e => e.mediaPartner && (!oggi || (e.date || '') >= oggi)).slice(0, 5)
  // Riquadro A al passaggio del mouse sul giorno, grigio neutro con titolo nero (Cirano, 22.11.2026)
  const [passa, setPassa] = useState<{ g: string; top: number } | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const tm = useRef<ReturnType<typeof setTimeout> | null>(null)
  const delGiorno = passa ? eventi.filter(e => e.date === passa.g) : []
  const apri = (g: string, el: HTMLElement) => {
    if (tm.current) clearTimeout(tm.current)
    const b = box.current?.getBoundingClientRect(), r = el.getBoundingClientRect()
    if (b) setPassa({ g, top: r.bottom - b.top + 6 })
  }
  const chiudi = () => { if (tm.current) clearTimeout(tm.current); tm.current = setTimeout(() => setPassa(null), 250) }
  const resta = () => { if (tm.current) clearTimeout(tm.current) }
  const vai = (g: string | null) => { if (g) window.location.href = `${eventiPathL(lang)}?giorno=${g}` }

  return (
    <div className="mb-8 space-y-5">
      {/* Riquadro verso il calendario completo, sopra il calendario (Cirano, 18.11.2026): ha preso il posto della pillola verde in fondo */}
      <a href={eventiPathL(lang)} className="group flex items-center gap-3.5 rounded-2xl bg-[#e8f4ec] hover:bg-[#dcefe3] dark:bg-[#16301f] dark:hover:bg-[#1b3a26] py-3.5 pl-3.5 pr-[18px] transition-colors">
        <span aria-hidden className="flex-none w-11 h-11 rounded-xl bg-[#0a7343] text-white flex items-center justify-center">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-sans font-bold text-[16px] leading-5 text-ink">{t.concerti}</span>
          <span className="block font-sans text-[13px] leading-[18px] text-corpo">{t.date}</span>
        </span>
        <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-none text-[#0e8a55] dark:text-[#2fb97c] transition-transform group-hover:translate-x-[3px]"><path d="M4 12h16M14 6l6 6-6 6" /></svg>
      </a>

      <div ref={box} className="relative" onMouseLeave={chiudi}>
        <CalendarWidget mese={mese} setMese={setMese} giorniEvento={giorni} giornoSel={passa?.g ?? null} setGiornoSel={vai} oggi={oggi} lang={lang} onPassa={apri} />
        {passa && delGiorno.length > 0 && (
          <div onMouseEnter={resta} style={{ top: passa.top }} className="absolute left-0 right-0 z-30 rounded-2xl border border-line bg-white dark:bg-[#171d19] shadow-[0_12px_32px_rgba(20,32,26,.18)] p-3">
            <p className="font-sans font-bold text-[11px] tracking-[.08em] uppercase text-corpo mb-1 px-1.5">{new Date(`${passa.g}T12:00:00`).toLocaleDateString(t.locale, { weekday: 'long', day: 'numeric', month: 'long' })} · {delGiorno.length}</p>
            <ul>
              {delGiorno.slice(0, 4).map(e => (
                <li key={e.id}>
                  <a href={eventoPathL(e.slug, lang)} className="flex items-center gap-3 px-1.5 py-1.5 rounded-xl hover:bg-[#efede8] dark:hover:bg-[#262b28] transition-colors">
                    {e.image ? <span aria-hidden className="flex-none w-11 h-11 rounded-lg bg-cover bg-center bg-line" style={{ backgroundImage: `url("${imgW(e.image, 120)}")` }} /> : <span aria-hidden className="flex-none w-11 h-11 rounded-lg bg-line" />}
                    <span className="min-w-0 flex-1">
                      <span className="block font-cooper font-semibold text-[14px] leading-[1.25] text-ink line-clamp-2">{e.title}</span>
                      <span className="block font-sans text-[12px] text-corpo mt-0.5 truncate">{[e.city ? nomeCitta(e.city, lang) : null, e.venue].filter(Boolean).join(' · ')}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <a href={`${eventiPathL(lang)}?giorno=${passa.g}`} className="block mt-1 px-1.5 py-1 rounded-lg font-sans font-bold text-[13px] text-ink hover:bg-[#efede8] dark:hover:bg-[#262b28]">{t.tutti}{delGiorno.length > 4 ? ` (${delGiorno.length})` : ''} →</a>
          </div>
        )}
      </div>


      {mp.length > 0 && (
        <div className="rounded-2xl border-2 border-[#e6b422] bg-[#fffdf2] dark:border-[#a37f12] dark:bg-[#24211a] p-4">
          <p className="font-sans font-bold text-[11px] tracking-[.1em] uppercase text-[#8a6400] dark:text-[#e6b422] mb-2">{t.mp}</p>
          <ul>
            {mp.map(e => {
              const d = e.date ? new Date(`${e.date}T12:00:00`) : null
              return (
                <li key={e.id}>
                  <a href={eventoPathL(e.slug, lang)} className="group flex items-center gap-3 -mx-2 px-2 py-2 rounded-xl hover:bg-[#f7efd2] dark:hover:bg-white/5 transition-colors">
                    {d && (
                      <span className="flex-none w-11 text-center rounded-lg bg-white dark:bg-black/30 border border-[#efd98a] py-1 leading-none">
                        <span className="block font-cooper font-bold text-[18px] text-ink">{d.getDate()}</span>
                        <span className="block font-sans text-[10px] uppercase tracking-wide text-[#8a6400] mt-0.5">{d.toLocaleDateString(t.locale, { month: 'short' }).replace('.', '')}</span>
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block font-cooper font-semibold text-[14px] leading-[1.25] text-ink line-clamp-2 group-hover:text-primary transition-colors">{e.title}</span>
                      <span className="block font-sans text-[12px] text-corpo mt-0.5 truncate">{[e.venue, e.city ? nomeCitta(e.city, lang) : null].filter(Boolean).join(' · ')}</span>
                    </span>
                    {e.image && <span aria-hidden className="flex-none w-10 h-12 rounded-md bg-cover bg-center bg-line" style={{ backgroundImage: `url("${imgW(e.image, 120)}")` }} />}
                  </a>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}
