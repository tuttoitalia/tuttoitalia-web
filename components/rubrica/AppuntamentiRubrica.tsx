'use client'

import '@/lib/primo-del-mese'
import Link from '@/components/Link'
import { useEffect, useState } from 'react'
import type { AppuntamentoPagina } from '@/lib/appuntamenti'

type Lang = 'it' | 'de' | 'fr' | 'en'

// Agenda «Appuntamenti in vista» nella colonna destra di una rubrica, sopra il banner. Arriva gia' filtrato al momento della
// ricostruzione (solo date da oggi in poi, lib/appuntamenti.ts); qui si tolgono anche nel browser
// gli appuntamenti finiti dopo l'ultima ricostruzione, cosi' una pagina vecchia di qualche giorno
// non annuncia un evento gia' chiuso.

const T: Record<Lang, { titolo: string; dettagli: string }> = {
  it: { titolo: 'Appuntamenti in vista', dettagli: 'Dettagli' },
  de: { titolo: 'Kommende Termine', dettagli: 'Details' },
  fr: { titolo: 'Rendez-vous à venir', dettagli: 'Détails' },
  en: { titolo: 'Upcoming dates', dettagli: 'Details' },
}
const LOC: Record<Lang, string> = { it: 'it-IT', de: 'de-CH', fr: 'fr-FR', en: 'en-GB' }

const utc = (iso: string) => { const [y, m, d] = iso.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)) }
const fmt = (iso: string, lang: Lang, o: Intl.DateTimeFormatOptions) => utc(iso).toLocaleDateString(LOC[lang], { timeZone: 'UTC', ...o })
const maiuscola = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** "9:00" -> "9.00" in italiano e tedesco, "9h00" in francese */
function ora(h: string, lang: Lang): string {
  const [hh, mm] = h.split(':')
  const o = String(Number(hh))
  return lang === 'fr' ? `${o}h${mm}` : lang === 'en' ? `${o}:${mm}` : `${o}.${mm}`
}
function orario(dalle: string, alle: string, lang: Lang): string {
  if (dalle && alle) {
    if (lang === 'de') return `${ora(dalle, lang)} bis ${ora(alle, lang)} Uhr`
    if (lang === 'fr') return `de ${ora(dalle, lang)} à ${ora(alle, lang)}`
    if (lang === 'en') return `${ora(dalle, lang)} to ${ora(alle, lang)}`
    return `dalle ${ora(dalle, lang)} alle ${ora(alle, lang)}`
  }
  const h = dalle || alle
  if (!h) return ''
  return lang === 'de' ? `ab ${ora(h, lang)} Uhr` : lang === 'fr' ? `dès ${ora(h, lang)}` : lang === 'en' ? `from ${ora(h, lang)}` : `dalle ${ora(h, lang)}`
}

/** Riquadro data: "23" e "OTTOBRE" per un giorno solo, "23-25" e "OTTOBRE" per piu' giorni nello stesso mese
 *  (mese per esteso, richiesta di Cirano 19.10.2026); a cavallo di due mesi resta abbreviato ("23 OTT", "2 NOV"). */
function blocco(giorni: AppuntamentoPagina['giorni'], lang: Lang) {
  const a = giorni[0].data, b = giorni[giorni.length - 1].data
  const mese = (iso: string, lungo = false) => fmt(iso, lang, { month: lungo ? 'long' : 'short' }).replace(/\.$/, '').toUpperCase()
  const g = (iso: string) => String(utc(iso).getUTCDate())
  if (a === b) return { giorno: g(a), mese: mese(a, true) }
  if (a.slice(0, 7) === b.slice(0, 7)) return { giorno: `${g(a)}-${g(b)}`, mese: mese(a, true) }
  return { giorno: `${g(a)} ${mese(a)}`, mese: `${g(b)} ${mese(b)}` }
}

export default function AppuntamentiRubrica({ appuntamenti, lang }: { appuntamenti: AppuntamentoPagina[]; lang: Lang }) {
  const [oggi, setOggi] = useState<string | null>(null)
  useEffect(() => { setOggi(new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' })) }, [])
  const lista = oggi ? appuntamenti.filter(a => a.giorni[a.giorni.length - 1].data >= oggi) : appuntamenti
  if (!lista.length) return null
  const t = T[lang]

  return (
    <section aria-labelledby="appuntamenti-titolo" className="mb-6">
      <h2 id="appuntamenti-titolo" className="font-cooper font-bold text-[19px] leading-[22px] text-ink mb-3">{t.titolo}</h2>
      <div className="grid gap-4">
        {lista.map(a => {
          const b = blocco(a.giorni, lang)
          const visibili = oggi ? a.giorni.filter(g => g.data >= oggi) : a.giorni
          return (
            <article key={a.id} className="flex gap-3.5 rounded-xl border border-line bg-card p-4">
              <div className="flex-none w-[84px] rounded-lg bg-primary text-white text-center py-2.5 px-1 self-start">
                <div className="font-cooper font-bold text-[19px] leading-6">{b.giorno}</div>
                <div className="font-sans font-semibold text-[11px] leading-4 mt-1">{b.mese}</div>
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-cooper font-bold text-[17px] leading-[22px] text-ink">{a.titolo}</h3>
                {a.luogo && <p className="font-sans text-[14px] leading-5 text-corpo mt-1">{a.luogo}</p>}
                <ul className="mt-2.5 space-y-1">
                  {visibili.map(g => {
                    const quando = maiuscola(fmt(g.data, lang, { weekday: 'long', day: 'numeric', month: 'long' }))
                    const h = orario(g.dalle, g.alle, lang)
                    return (
                      <li key={g.data} className="font-sans text-[13px] leading-[19px] text-ink">
                        <span className="font-semibold">{quando}</span>{h ? `: ${h}` : ''}
                      </li>
                    )
                  })}
                </ul>
                {a.href && (
                  <Link href={a.href}
                    className="mt-3.5 inline-flex items-center gap-1.5 rounded-lg bg-[#1f2937] text-white text-[13px] font-semibold px-4 py-2 hover:bg-black transition-colors">
                    {t.dettagli}
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                  </Link>
                )}
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
