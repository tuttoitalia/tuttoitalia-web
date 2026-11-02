'use client'

import '@/lib/primo-del-mese'
import Link from '@/components/Link'
import { useEffect, useRef, useState } from 'react'
import { imgProps } from '@/lib/img'
import type { StoriaArtista } from '@/lib/storie-artista'

// Carosello orizzontale degli altri articoli sullo stesso artista (lib/storie-artista.ts):
// prima i servizi fotografici, con il numero di foto sulla copertina. Scorre col dito o con
// le frecce (da tablet in su); le card sono link normali, quindi leggibili anche dai motori.
const T: Record<string, { titolo: (n: string) => string; foto: (n: number) => string; prima: string; dopo: string }> = {
  it: { titolo: n => `${n}: notizie e foto`, foto: n => `${n} foto`, prima: 'Indietro', dopo: 'Avanti' },
  de: { titolo: n => `${n}: News und Fotos`, foto: n => `${n} Fotos`, prima: 'Zurück', dopo: 'Weiter' },
  fr: { titolo: n => `${n} : actualités et photos`, foto: n => `${n} photos`, prima: 'Précédent', dopo: 'Suivant' },
  en: { titolo: n => `${n}: news and photos`, foto: n => `${n} photos`, prima: 'Previous', dopo: 'Next' },
}

const MESI: Record<string, string> = { it: 'it-CH', de: 'de-CH', fr: 'fr-CH', en: 'en-GB' }

function data(d: string | null, lang: string): string {
  if (!d) return ''
  const t = Date.parse(d)
  return Number.isNaN(t) ? '' : new Date(t).toLocaleDateString(MESI[lang] || 'it-CH', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Zurich' })
}

export default function CaroselloArtista({ nome, storie, lang = 'it' }: { nome: string; storie: StoriaArtista[]; lang?: string }) {
  const t = T[lang] || T.it
  const riga = useRef<HTMLDivElement>(null)
  // Frecce solo se le notizie non stanno tutte nella riga (Cirano, 28.10.2026: con 4 notizie
  // su schermo largo non servivano). Si ricalcola quando cambia la larghezza.
  const [scorre, setScorre] = useState(false)
  useEffect(() => {
    const el = riga.current
    if (!el) return
    const misura = () => setScorre(el.scrollWidth > el.clientWidth + 4)
    misura()
    const ro = new ResizeObserver(misura)
    ro.observe(el)
    return () => ro.disconnect()
  }, [storie.length])
  const scorri = (verso: 1 | -1) => {
    const el = riga.current
    if (el) el.scrollBy({ left: verso * Math.max(260, el.clientWidth * 0.8), behavior: 'smooth' })
  }
  const freccia = 'hidden sm:flex w-9 h-9 items-center justify-center rounded-full border border-line text-ink hover:border-primary hover:text-primary transition-colors'

  return (
    <section aria-labelledby="carosello-artista" className="container-tt mt-12">
      <div className="flex items-center justify-between gap-4 border-b border-line pb-3 mb-5">
        <h2 id="carosello-artista" className="font-cooper font-bold text-ink text-[21px] sm:text-[24px]">{t.titolo(nome)}</h2>
        {scorre && <div className="flex gap-2 shrink-0">
          <button type="button" onClick={() => scorri(-1)} aria-label={t.prima} className={freccia}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
          </button>
          <button type="button" onClick={() => scorri(1)} aria-label={t.dopo} className={freccia}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
          </button>
        </div>}
      </div>

      <div ref={riga} className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {storie.map(s => (
          <Link key={s.slug} href={`/news/${s.slug}`} className="group snap-start shrink-0 w-[240px] sm:w-[280px]">
            <span className="zoom-foto relative block aspect-[4/3] rounded-xl overflow-hidden bg-line">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img {...imgProps(s.cover, '280px', [320, 480, 640])} alt="" loading="lazy" decoding="async"
                className="absolute inset-0 w-full h-full object-cover" />
              {s.foto >= 3 && (
                <span className="absolute left-2 bottom-2 flex items-center gap-1.5 rounded-full bg-black/70 text-white font-sans text-[12px] font-semibold px-2.5 py-1">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" /><circle cx="12" cy="13" r="3" />
                  </svg>
                  {t.foto(s.foto)}
                </span>
              )}
            </span>
            <span className="block font-cooper font-semibold text-[16px] leading-[21px] text-ink mt-3 line-clamp-3 group-hover:text-primary transition-colors">{s.title}</span>
            {s.date && <span className="block meta-text mt-1.5">{data(s.date, lang)}</span>}
          </Link>
        ))}
      </div>
    </section>
  )
}
