'use client'

// Timer dei concorsi «In arrivo» (Cirano, 23.10.2026): «Puoi partecipare tra» con giorni, ore, minuti e
// secondi che scorrono. A zero il timer lascia il posto al pulsante «Partecipa ora» (la pagina e' statica:
// il concorso passa fra quelli in corso alla ricostruzione successiva, ma il lettore puo' gia' entrare).

import Link from '@/components/Link'
import { useEffect, useState } from 'react'
import type { LangConc } from './formato'

const T: Record<LangConc, { tra: string; u: [string, string, string, string]; ora: string }> = {
  it: { tra: 'Puoi partecipare tra', u: ['giorni', 'ore', 'minuti', 'secondi'], ora: 'Partecipa ora' },
  de: { tra: 'Teilnahme möglich in', u: ['Tage', 'Std.', 'Min.', 'Sek.'], ora: 'Jetzt mitmachen' },
  fr: { tra: 'Tu pourras participer dans', u: ['jours', 'heures', 'min', 'sec'], ora: 'Participer maintenant' },
  en: { tra: 'You can enter in', u: ['days', 'hours', 'min', 'sec'], ora: 'Enter now' },
}

export default function PuoiPartecipareTra({ quando, href, lang }: { quando: string | null; href: string; lang: LangConc }) {
  const t = T[lang]
  const [ora, setOra] = useState<number | null>(null)
  useEffect(() => {
    setOra(Date.now())
    const i = setInterval(() => setOra(Date.now()), 1000)
    return () => clearInterval(i)
  }, [])
  const inizio = quando ? Date.parse(quando) : NaN
  if (ora == null || Number.isNaN(inizio)) return null
  if (inizio <= ora) {
    return (
      <Link href={href} className="inline-flex min-h-[52px] items-center rounded-full bg-[#c8102e] px-6 font-cooper text-[19px] font-bold text-white hover:bg-[#a50b0b]">{t.ora}</Link>
    )
  }
  const s = Math.floor((inizio - ora) / 1000)
  const v = [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60]
  return (
    <div>
      <div className="font-cooper text-[15px] font-bold uppercase tracking-[.06em] text-[#f2c84b]">{t.tra}</div>
      <div className="mt-2 flex gap-2" role="timer" aria-label={`${t.tra} ${v[0]} ${t.u[0]}, ${v[1]} ${t.u[1]}, ${v[2]} ${t.u[2]}`}>
        {v.map((n, i) => (
          <div key={i} aria-hidden className="min-w-[64px] rounded-xl border border-[#f2c84b]/40 bg-white/[.07] px-2.5 py-2 text-center">
            <b className="block font-cooper text-[30px] font-bold leading-none text-[#f2c84b] tabular-nums">{String(n).padStart(i ? 2 : 1, '0')}</b>
            <span className="font-sans text-[11px] uppercase tracking-[.08em] text-[#d8cfba]">{t.u[i]}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
