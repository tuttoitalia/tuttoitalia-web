'use client'

// Conto alla rovescia del concorso in evidenza (pagina Concorsi «premium», 23.10.2026): giorni, ore e
// minuti alla chiusura delle iscrizioni, aggiornati ogni 20 secondi. Compare solo nel browser.
import { useEffect, useState } from 'react'
import type { LangConc } from './formato'

const ET: Record<LangConc, [string, string, string]> = {
  it: ['giorni', 'ore', 'minuti'], de: ['Tage', 'Stunden', 'Minuten'], fr: ['jours', 'heures', 'minutes'], en: ['days', 'hours', 'minutes'],
}

export default function ContoRovescia({ quando, lang }: { quando: string | null; lang: LangConc }) {
  const [ora, setOra] = useState<number | null>(null)
  useEffect(() => {
    setOra(Date.now())
    const i = setInterval(() => setOra(Date.now()), 20_000)
    return () => clearInterval(i)
  }, [])
  const fine = quando ? Date.parse(quando) : NaN
  if (ora == null || Number.isNaN(fine) || fine <= ora) return null
  const min = Math.floor((fine - ora) / 60_000)
  const v = [Math.floor(min / 1440), Math.floor((min % 1440) / 60), min % 60]
  return (
    <div className="flex gap-2" aria-label={`${v[0]} ${ET[lang][0]}, ${v[1]} ${ET[lang][1]}, ${v[2]} ${ET[lang][2]}`}>
      {v.map((n, i) => (
        <div key={i} aria-hidden className="min-w-[66px] rounded-xl border border-[#ecd28a] bg-[#fff8e6] px-3 py-2 dark:border-white/15 dark:bg-white/[.08] text-center">
          <b className="block font-cooper text-[30px] font-bold leading-none text-[#131313] tabular-nums dark:text-white">{n}</b>
          <span className="font-sans text-[11px] uppercase tracking-[.08em] text-[#8a6400] dark:text-[#cfc8b6]">{ET[lang][i]}</span>
        </div>
      ))}
    </div>
  )
}
