'use client'

// «In arrivo» compatto (Cirano, 23.10.2026): quando i concorsi in arrivo sono piu' di 4, al posto delle
// card grandi una striscia scura per il prossimo ad aprire e una griglia di card piccole, con i filtri per
// mese dell'evento e «Mostra tutti» dopo 8. Sotto i 5 concorsi restano le card grandi (ElencoConcorsi).

import Link from '@/components/Link'
import { useEffect, useState } from 'react'
import type { LangConc } from './formato'

export type VoceArrivo = {
  id: string; href: string; titolo: string; img: string | null; premio: string
  quando: string; dove: string; apre: string; apreIso: string | null; mese: string; meseNome: string
}

const T: Record<LangConc, { tutti: string; prossimo: string; giorni: string; mostra: (n: number) => string; mese: string; apre: (d: string) => string }> = {
  it: { tutti: 'Tutti', prossimo: 'Il prossimo ad aprire', giorni: 'giorni', mostra: n => `Mostra tutti i ${n} in arrivo`, mese: 'Mese dell’evento', apre: d => `Apre il ${d}` },
  de: { tutti: 'Alle', prossimo: 'Als Nächstes offen', giorni: 'Tage', mostra: n => `Alle ${n} anzeigen`, mese: 'Monat des Events', apre: d => `Ab ${d}` },
  fr: { tutti: 'Tous', prossimo: 'Le prochain à ouvrir', giorni: 'jours', mostra: n => `Voir les ${n} concours`, mese: 'Mois de l’événement', apre: d => `Ouvre le ${d}` },
  en: { tutti: 'All', prossimo: 'Next to open', giorni: 'days', mostra: n => `Show all ${n} coming up`, mese: 'Event month', apre: d => `Opens ${d}` },
}

function Giorni({ iso, lang }: { iso: string | null; lang: LangConc }) {
  const [ora, setOra] = useState<number | null>(null)
  useEffect(() => { setOra(Date.now()); const i = setInterval(() => setOra(Date.now()), 60_000); return () => clearInterval(i) }, [])
  const fine = iso ? Date.parse(iso) : NaN
  if (ora == null || Number.isNaN(fine) || fine <= ora) return null
  const g = Math.ceil((fine - ora) / 86_400_000)
  return (
    <div className="flex-none min-w-[62px] rounded-[10px] border border-[#f2c84b]/35 bg-white/[.07] px-2 py-1.5 text-center">
      <b className="block font-cooper text-[26px] font-bold leading-none text-[#f2c84b] tabular-nums">{g}</b>
      <span className="font-sans text-[10.5px] font-semibold uppercase tracking-[.08em] text-[#d8cfba]">{T[lang].giorni}</span>
    </div>
  )
}

export default function InArrivoCompatto({ voci, lang }: { voci: VoceArrivo[]; lang: LangConc }) {
  const t = T[lang]
  const [mese, setMese] = useState('tutti')
  const [aperti, setAperti] = useState(false)
  const mesi = voci.reduce<{ k: string; n: string }[]>((acc, v) => (v.mese && !acc.some(x => x.k === v.mese) ? [...acc, { k: v.mese, n: v.meseNome }] : acc), [])
    .sort((a, b) => a.k.localeCompare(b.k))
  const filtrate = voci.filter(v => mese === 'tutti' || v.mese === mese)
  const [primo, ...resto] = filtrate
  const visibili = aperti ? resto : resto.slice(0, 8)

  return (
    <div>
      {mesi.length > 1 && (
        <div role="group" aria-label={t.mese} className="mb-4 flex flex-wrap gap-2">
          {[{ k: 'tutti', n: t.tutti }, ...mesi].map(m => (
            <button key={m.k} type="button" aria-pressed={mese === m.k} onClick={() => setMese(m.k)}
              className={`min-h-[40px] rounded-full px-4 font-sans text-[14px] capitalize ${mese === m.k ? 'bg-[#131313] font-bold text-[#f2c84b] dark:bg-[#f2c84b] dark:text-[#241800]' : 'border-[1.5px] border-[#d9cba2] bg-white font-semibold text-[#3b3627] dark:border-white/20 dark:bg-transparent dark:text-[#e7e2d6]'}`}>
              {m.n}
            </button>
          ))}
        </div>
      )}

      {primo && (
        <Link href={primo.href} className="flex items-center gap-4 rounded-[20px] bg-[#17150f] p-3.5 text-[#e7e2d6] shadow-[0_24px_50px_-36px_rgba(0,0,0,.6)] hover:ring-2 hover:ring-[#f2c84b]/60">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {primo.img && <img src={primo.img} alt="" className="h-[108px] w-[86px] flex-none rounded-xl object-cover outline outline-2 -outline-offset-2 outline-[#d9a520]" />}
          <div className="min-w-0 flex-1">
            <div className="font-cooper text-[14px] font-bold uppercase tracking-[.06em] text-[#f2c84b]">{t.prossimo} · {t.apre(primo.apre)}</div>
            <div className="mt-1 font-cooper text-[24px] font-bold uppercase leading-none text-white sm:text-[28px]">{primo.titolo}</div>
            <div className="mt-1.5 font-sans text-[14.5px] text-[#d8cfba]">{[primo.quando, primo.dove].filter(Boolean).join(' · ')}</div>
          </div>
          <Giorni iso={primo.apreIso} lang={lang} />
        </Link>
      )}

      {visibili.length > 0 && (
        <ul className="mt-4 grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(min(100%,220px),1fr))]">
          {visibili.map(v => (
            <li key={v.id} className="min-w-0">
              <Link href={v.href} className="group flex h-full flex-col overflow-hidden rounded-[18px] border border-[#ecdcae] bg-white shadow-[0_18px_40px_-32px_rgba(120,86,0,.5)] dark:border-white/10 dark:bg-[#1b1915]">
                <span className="relative block aspect-[4/3] overflow-hidden bg-[#1b1915]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {v.img && <img src={v.img} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />}
                  <span className="absolute left-2.5 top-2.5 rounded-full border border-[#f2c84b]/55 bg-[#17150f]/85 px-2.5 py-1 font-cooper text-[14px] font-bold uppercase tracking-[.04em] text-[#f2c84b]">{t.apre(v.apre)}</span>
                </span>
                <span className="flex flex-col gap-1.5 px-3.5 pb-3.5 pt-3">
                  <span className="font-cooper text-[22px] font-bold uppercase leading-none text-[#131313] dark:text-white">{v.titolo}</span>
                  <span className="font-sans text-[14px] text-[#4a4538] dark:text-[#cfc8b6]">{[v.quando, v.dove].filter(Boolean).join(' · ')}</span>
                  {v.premio && <span className="mt-0.5 self-start rounded-full bg-gradient-to-br from-[#f2c84b] to-[#c98f0e] px-2.5 py-1 font-cooper text-[15px] font-bold leading-none text-[#241800]">★ {v.premio}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {!aperti && resto.length > 8 && (
        <div className="mt-5 text-center">
          <button type="button" onClick={() => setAperti(true)} className="min-h-[48px] rounded-full border-[1.5px] border-[#131313] px-5 font-sans text-[15px] font-bold text-[#131313] dark:border-[#f2c84b] dark:text-[#f2c84b]">
            {t.mostra(filtrate.length)}
          </button>
        </div>
      )}
    </div>
  )
}
