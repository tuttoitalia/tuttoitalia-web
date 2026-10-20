'use client'

// «Chiude tra 2 giorni 4 ore»: quanto manca alla chiusura delle iscrizioni, aggiornato ogni minuto.
// Nella pagina statica compare solo dopo il primo disegno nel browser (l'ora del build non vale).
import { useEffect, useState } from 'react'
import type { LangConc } from './formato'
import { TP } from './lingua'
import { IcOrologio } from '@/components/evento/Icone'

export default function ChiudeTra({ quando, lang }: { quando: string | null; lang: LangConc }) {
  const t = TP[lang]
  const [ora, setOra] = useState<number | null>(null)
  useEffect(() => {
    setOra(Date.now())
    const i = setInterval(() => setOra(Date.now()), 60_000)
    return () => clearInterval(i)
  }, [])
  const fine = quando ? Date.parse(quando) : NaN
  if (ora == null || Number.isNaN(fine)) return null
  const min = Math.floor((fine - ora) / 60_000)
  if (min <= 0) return <p className="font-sans text-[14px] font-semibold text-meta">{t.chiuso}</p>
  const g = Math.floor(min / 1440), h = Math.floor((min % 1440) / 60), m = min % 60
  const testo = g > 0 ? `${t.giorni(g)}${h ? ` ${t.ore(h)}` : ''}` : h > 0 ? `${t.ore(h)}${m ? ` ${t.minuti(m)}` : ''}` : t.minuti(m)
  const urgente = min < 24 * 60
  return (
    <p className={`inline-flex items-center gap-2 rounded-full px-3 py-1 font-sans text-[14px] font-semibold ${urgente ? 'bg-primary text-white' : 'bg-[#fff1d6] text-[#7a4b00]'}`}>
      <IcOrologio size={15} />{t.chiudeTra} {testo}
    </p>
  )
}
