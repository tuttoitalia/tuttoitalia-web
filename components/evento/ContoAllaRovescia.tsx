'use client'

import { useEffect, useState } from 'react'
import type { Lang } from '@/lib/i18n'
import { TS } from './testi-scheda'

// «Tra 12 giorni» / «Domani» / «Oggi»: calcolato nel browser, perche' la pagina e' statica e
// un numero scritto al momento della build sarebbe sbagliato il giorno dopo.
export default function ContoAllaRovescia({ data, lang }: { data: string; lang: Lang }) {
  const [giorni, setGiorni] = useState<number | null>(null)
  useEffect(() => {
    const oggi = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' })
    const g = Math.round((Date.parse(`${data}T00:00:00Z`) - Date.parse(`${oggi}T00:00:00Z`)) / 86400000)
    setGiorni(Number.isFinite(g) ? g : null)
  }, [data])
  if (giorni === null || giorni < 0 || giorni > 365) return null
  const t = TS[lang]
  const testo = giorni === 0 ? t.oggi : giorni === 1 ? t.domani : t.traGiorni(giorni)
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white text-[#0a7343] px-3 py-1 font-sans font-extrabold text-[12.5px] tracking-[.04em] uppercase">
      <span className="w-2 h-2 rounded-full bg-[#0a7343] animate-pulse" aria-hidden />
      {testo}
    </span>
  )
}
