'use client'

import '@/lib/primo-del-mese'
import { useEffect, useMemo, useState } from 'react'
import type { Lang } from '@/lib/i18n'
import { CalendarWidget } from '@/components/EventiCalendario'
import { eventiPathL, eventoPathL, nomeCitta } from '@/lib/eventi-i18n'
import { imgW } from '@/lib/img'

// Colonna destra della rubrica Eventi (sopra il banner): il calendario degli eventi (lo stesso
// widget di /eventi: un clic su un giorno apre /eventi?giorno=...), poi i prossimi 5 eventi con
// tuttoitalia Media Partner in forma sintetica e il link al calendario completo.
export type EventoAgenda = { id: string; slug: string; title: string; date: string | null; city: string | null; venue: string | null; image: string | null; mediaPartner: boolean }

const T: Record<Lang, { mp: string; tutti: string; locale: string }> = {
  it: { mp: 'Media Partner tuttoitalia', tutti: 'Prossimi eventi italiani in Svizzera', locale: 'it-CH' },
  de: { mp: 'Medienpartner tuttoitalia', tutti: 'Kommende italienische Veranstaltungen in der Schweiz', locale: 'de-CH' },
  fr: { mp: 'Partenaire média tuttoitalia', tutti: 'Prochains événements italiens en Suisse', locale: 'fr-CH' },
  en: { mp: 'tuttoitalia media partner', tutti: 'Upcoming Italian events in Switzerland', locale: 'en-GB' },
}

export default function AgendaEventi({ eventi, lang }: { eventi: EventoAgenda[]; lang: Lang }) {
  const t = T[lang]
  const [oggi, setOggi] = useState<string | null>(null)
  const [mese, setMese] = useState((eventi[0]?.date || new Date().toISOString()).slice(0, 7))
  useEffect(() => { const d = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' }); setOggi(d); setMese(d.slice(0, 7)) }, [])
  const giorni = useMemo(() => new Set(eventi.map(e => e.date).filter((d): d is string => !!d)), [eventi])
  const mp = eventi.filter(e => e.mediaPartner && (!oggi || (e.date || '') >= oggi)).slice(0, 5)
  const vai = (g: string | null) => { if (g) window.location.href = `${eventiPathL(lang)}?giorno=${g}` }

  return (
    <div className="mb-8 space-y-5">
      <CalendarWidget mese={mese} setMese={setMese} giorniEvento={giorni} giornoSel={null} setGiornoSel={vai} oggi={oggi} lang={lang} />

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

      <a href={eventiPathL(lang)} className="flex items-center justify-between gap-2 rounded-full bg-[#0a7343] px-5 py-2.5 font-sans font-semibold text-[14px] text-white hover:bg-[#085c36]">
        {t.tutti} <span aria-hidden>›</span>
      </a>
    </div>
  )
}
