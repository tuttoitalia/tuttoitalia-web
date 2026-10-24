'use client'

import { useState } from 'react'
import { imgProps } from '@/lib/img'
import Lightbox from './Lightbox'
import { IcZoom } from './Icone'
import type { Lang } from '@/lib/i18n'
import { TE } from '@/lib/eventi-i18n'

// Riquadro "Locandina ufficiale" della colonna destra. Client solo per aprire la
// locandina a tutto schermo. Con mediaPartner sotto la locandina c'e' il logo di
// tuttoItalia e il bollino giallo, come sul calendario di riferimento.
export default function PosterUfficiale({ src, w, h, titolo, mediaPartner, className = '', lang = 'it', senzaTitolo = false }: {
  /** seconda copertina (Poster 2): solo la foto alla sua proporzione, senza il titolo «Locandina ufficiale» */
  senzaTitolo?: boolean
  lang?: Lang
  src: string
  w: number | null
  h: number | null
  titolo: string
  mediaPartner: boolean
  className?: string
}) {
  const [aperta, setAperta] = useState(false)
  const t = TE[lang]
  // Misure note: il riquadro ha subito la proporzione giusta (niente salti quando la foto
  // arriva). Sconosciute: proporzione di una locandina standard, foto intera su sfondo neutro.
  const rapporto = w && h ? `${w} / ${h}` : '5 / 7'
  // Una locandina piccola non si ingrandisce oltre il 160%: meglio nitida e piu' stretta.
  // locandine piccole (sotto 250 px, es. anteprime di biglietteria 222x222) alla loro misura vera: ingrandite si sgranano
  const maxW = w ? (w < 250 ? `${w}px` : `${Math.max(Math.round(w * 1.6), 260)}px`) : undefined

  return (
    <section {...(senzaTitolo ? { 'aria-label': t.locandinaDi(titolo) } : { 'aria-labelledby': 'ev-poster-titolo' })}
      className={`rounded-2xl border border-line bg-card p-4 sm:p-5 ${className}`}>
      {!senzaTitolo && (
        <h2 id="ev-poster-titolo" className="text-center font-cooper font-semibold text-[15px] leading-5 text-[rgb(var(--ev-verde))]">
          {t.locandinaUfficiale}
        </h2>
      )}
      <button type="button" onClick={() => setAperta(true)} aria-haspopup="dialog"
        aria-label={t.ingrandisci(titolo)}
        className={`group relative ${senzaTitolo ? '' : 'mt-4 '}mx-auto block w-full overflow-hidden rounded-xl border border-line bg-line cursor-zoom-in`}
        style={senzaTitolo && !(w && h) ? { maxWidth: maxW } : { aspectRatio: rapporto, maxWidth: maxW }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img {...imgProps(src, '(min-width: 1024px) 400px, (min-width: 640px) 420px, 90vw', [320, 480, 640, 960])}
          alt={t.locandinaDi(titolo)} loading="lazy" decoding="async" className="w-full h-full object-contain" />
        <span aria-hidden className="absolute bottom-2.5 right-2.5 w-9 h-9 rounded-full bg-black/60 text-white flex items-center justify-center opacity-90 group-hover:opacity-100 group-hover:bg-black/75 transition-opacity">
          <IcZoom size={18} />
        </span>
      </button>

      {mediaPartner && (
        <div className="mt-5 pt-5 border-t border-line flex flex-col items-center gap-3">
          {/* Come nell'header: marchio a colori di giorno, in due grigi di notte. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.svg" alt="tuttoItalia.ch" width={150} height={36} className="h-9 w-auto block dark:hidden" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-notte.png" alt="tuttoItalia.ch" width={150} height={36} className="h-9 w-auto hidden dark:block" />
          <span className="inline-block rounded-full bg-gradient-to-r from-[#f7c948] to-[#eba70f] px-5 py-2 text-[12px] font-extrabold uppercase tracking-[.08em] text-[#3d2a00] shadow-sm">
            Official Media Partner
          </span>
        </div>
      )}

      {aperta && (
        <Lightbox immagini={[src]} indice={0} onIndice={() => {}} onChiudi={() => setAperta(false)}
          titolo={t.locandinaTitolo(titolo)} alt={t.locandinaDi(titolo)} lang={lang} />
      )}
    </section>
  )
}
