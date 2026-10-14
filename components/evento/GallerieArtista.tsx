'use client'

import { useState } from 'react'
import { imgProps } from '@/lib/img'
import Lightbox from './Lightbox'
import type { Lang } from '@/lib/i18n'
import { TE } from '@/lib/eventi-i18n'

// Gallerie fotografiche di eventi passati dell'artista. Ogni card ha un mosaico di tre
// anteprime (le immagini arrivano pigre e ridimensionate da imgProps) e apre un lightbox
// a tutto schermo con tutte le foto. Per non appesantire la pagina la lista foto passata
// qui e' gia' limitata dal chiamante: il resto resta nell'articolo (link nel lightbox).
const WWW = 'https://www.tuttoitalia.ch'

export type GalleriaScheda = {
  slug: string
  title: string
  /** Data gia' scritta ("22 aprile 2026"), vuota se non nota. */
  data: string
  /** Quante foto ha la galleria nell'articolo (puo' superare images.length). */
  count: number
  images: string[]
}

export default function GallerieArtista({ nome, gallerie, lang = 'it' }: { nome: string; gallerie: GalleriaScheda[]; lang?: Lang }) {
  const t = TE[lang]
  const [aperta, setAperta] = useState<{ g: number; i: number } | null>(null)
  if (!gallerie.length) return null
  const g = aperta ? gallerie[aperta.g] : null

  return (
    <section aria-labelledby="ev-gallerie-titolo" className="mt-14">
      <div className="bordered-title"><h2 id="ev-gallerie-titolo" className="bt-heading">{t.gallerieDi(nome)}</h2></div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-[30px] gap-y-9">
        {gallerie.map((x, k) => {
          const anteprime = x.images.slice(0, 3)
          const altre = x.count - anteprime.length
          return (
            <div key={x.slug}>
              <button type="button" onClick={() => setAperta({ g: k, i: 0 })} aria-haspopup="dialog"
                aria-label={t.apriGalleria(x.title, x.count)}
                className="group block w-full text-left cursor-zoom-in">
                <span className="zoom-foto grid grid-cols-3 grid-rows-2 gap-1 aspect-[3/2] bg-line">
                  {anteprime.map((src, j) => (
                    <span key={src + j} className={`relative block overflow-hidden ${j === 0 ? 'col-span-2 row-span-2' : ''}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img {...imgProps(src, j === 0 ? '(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw' : '(min-width: 1024px) 140px, 25vw', j === 0 ? [320, 480, 640] : [160, 240, 320])}
                        alt="" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover" />
                      {j === anteprime.length - 1 && altre > 0 && (
                        <span aria-hidden className="absolute inset-0 bg-black/45 flex items-center justify-center text-white font-cooper font-bold text-[20px]">+{altre}</span>
                      )}
                    </span>
                  ))}
                </span>
                <span className="block font-cooper font-semibold text-[17px] leading-[22px] text-ink mt-3 line-clamp-2 group-hover:text-primary transition-colors">{x.title}</span>
                <span className="block meta-text mt-1.5">{[x.data, t.nFoto(x.count)].filter(Boolean).join(' · ')}</span>
              </button>
            </div>
          )
        })}
      </div>

      {aperta && g && (
        <Lightbox immagini={g.images} indice={aperta.i}
          onIndice={i => setAperta({ g: aperta.g, i })} onChiudi={() => setAperta(null)}
          titolo={g.title} alt={g.title} lang={lang}
          link={{ href: `${WWW}/news/${g.slug}`, testo: g.count > g.images.length ? t.tutteFotoArticolo(g.count) : t.leggiArticolo }} />
      )}
    </section>
  )
}
