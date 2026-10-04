'use client'

import { useRef } from 'react'
import type { Lang } from '@/lib/i18n'
import { imgW } from '@/lib/img'

// Carosello delle locandine degli eventi di cui tuttoItalia e' media partner e non ancora
// svolti (casella «Carosello locandine» nel gestionale, lib/eventi.ts locandineCarosello).
// Scorre col dito o con le frecce; ogni locandina apre la scheda su eventi.tuttoitalia.ch.
export type Locandina = { slug: string; title: string; locandina: string; url: string; data: string; luogo: string }

const TITOLO: Record<Lang, string> = {
  it: 'Prossimi eventi con tuttoItalia', de: 'Nächste Events mit tuttoItalia',
  fr: 'Prochains événements avec tuttoItalia', en: 'Upcoming events with tuttoItalia',
}
const PRECEDENTI: Record<Lang, string> = { it: 'Locandine precedenti', de: 'Vorherige Plakate', fr: 'Affiches précédentes', en: 'Previous posters' }
const SUCCESSIVE: Record<Lang, string> = { it: 'Locandine successive', de: 'Nächste Plakate', fr: 'Affiches suivantes', en: 'Next posters' }

export default function CaroselloLocandine({ lang, locandine }: { lang: Lang; locandine: Locandina[] }) {
  const pista = useRef<HTMLDivElement>(null)
  if (!locandine.length) return null
  const scorri = (verso: 1 | -1) => {
    const el = pista.current
    if (el) el.scrollBy({ left: verso * el.clientWidth * 0.85, behavior: 'smooth' })
  }
  const freccia = 'w-9 h-9 rounded-full border border-line bg-card text-ink flex items-center justify-center hover:border-ink transition-colors'
  return (
    <section className="py-2">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h2 className="font-cooper font-bold text-[19px] leading-[22px] text-ink">{TITOLO[lang]}</h2>
        {locandine.length > 1 && (
          <div className="flex gap-2">
            <button type="button" onClick={() => scorri(-1)} aria-label={PRECEDENTI[lang]} className={freccia}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M15 18l-6-6 6-6" /></svg>
            </button>
            <button type="button" onClick={() => scorri(1)} aria-label={SUCCESSIVE[lang]} className={freccia}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M9 18l6-6-6-6" /></svg>
            </button>
          </div>
        )}
      </div>
      <div ref={pista} className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-3 [scrollbar-width:thin]">
        {locandine.map(l => (
          <a key={l.slug} href={l.url} className="group snap-start shrink-0 w-[200px] sm:w-[230px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imgW(l.locandina, 480)} alt={l.title} loading="lazy" decoding="async"
              className="w-full h-[285px] sm:h-[328px] object-cover rounded-md border border-line bg-line group-hover:opacity-90 transition-opacity" />
            <span className="block mt-2 meta-text">{[l.data, l.luogo].filter(Boolean).join(' · ')}</span>
            <span className="block font-cooper font-semibold text-ink text-[15px] leading-[19px] line-clamp-2 group-hover:text-primary transition-colors">{l.title}</span>
          </a>
        ))}
      </div>
    </section>
  )
}
