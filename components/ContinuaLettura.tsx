'use client'

import Link from 'next/link'
import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { imgProps, sizesCover } from '@/lib/img'
import BannerSlot from '@/components/BannerSlot'

// "Continua con la lettura" a caricamento progressivo: 12 notizie, un banner,
// altre 12, poi un bottone "Continua" che carica altre notizie a pagine di 24,
// con una pubblicità in mezzo a ogni pagina. Legge l'elenco articoli dal
// public/continua-<lingua>.json (generato al build da build-search-index.mjs).
type Voce = { s: string; t: string; c: string; d: string; l: string; i: string; w?: number; r?: string; p?: string; fr?: number }

const PAGINA = 24
const META = 12 // dopo quante notizie mettere la pubblicità (metà pagina)

const BTN: Record<string, string> = { it: 'Continua', de: 'Weiter', fr: 'Continuer', en: 'Load more' }

export default function ContinuaLettura({ lang, escludi, titolo, leggi }: {
  lang: string; escludi: string[]; titolo: string; leggi: string
}) {
  const [tutte, setTutte] = useState<Voce[] | null>(null)
  const [mostrati, setMostrati] = useState(PAGINA)

  const ancora = useRef<HTMLDivElement>(null)

  // Elenco leggero della lingua (public/continua-<lingua>.json, ~60 KB) caricato solo quando
  // chi legge si avvicina al fondo dell'articolo: niente traffico mentre si apre la pagina.
  useEffect(() => {
    let alive = true
    const carica = () => fetch(`/continua-${lang}.json`).then(r => r.json()).then((d: Voce[]) => { if (alive) setTutte(Array.isArray(d) ? d : []) }).catch(() => { if (alive) setTutte([]) })
    const el = ancora.current
    if (!el || !('IntersectionObserver' in window)) { carica(); return () => { alive = false } }
    const io = new IntersectionObserver(v => { if (v.some(x => x.isIntersecting)) { io.disconnect(); carica() } }, { rootMargin: '1200px 0px' })
    io.observe(el)
    return () => { alive = false; io.disconnect() }
  }, [lang])

  const lista = useMemo(() => {
    if (!tutte) return []
    const esc = new Set(escludi)
    return tutte
      // senza foto la card resta un buco nella griglia: le notizie senza immagine non si mostrano qui
      .filter(v => v.l === lang && !esc.has(v.s) && !!v.i)
      .sort((a, b) => (b.d || '').localeCompare(a.d || ''))
  }, [tutte, lang, escludi])

  if (!tutte || lista.length === 0) return <div ref={ancora} aria-hidden />

  const visibili = lista.slice(0, mostrati)

  // Le notizie vengono spezzate in blocchi separati da un banner a TUTTA LARGHEZZA
  // (fascia grigia edge-to-edge, come il banner dell'articolo), invece di infilare
  // il banner dentro la griglia dove il grigio resterebbe stretto quanto le colonne.
  // Un banner dopo la 12ª notizia di ogni pagina da 24 (indici 12, 36, 60…).
  const blocchi: Voce[][] = []
  {
    let start = 0
    for (let taglio = META; taglio < visibili.length; taglio += PAGINA) {
      blocchi.push(visibili.slice(start, taglio))
      start = taglio
    }
    blocchi.push(visibili.slice(start))
  }

  return (
    <section className="mt-12 mb-6">
      <div className="container-tt">
        <div className="bordered-title"><h3 className="bt-heading">{titolo}</h3></div>
      </div>
      {blocchi.map((blocco, bi) => (
        <Fragment key={bi}>
          <div className="container-tt">
            {/* Card a vetro offuscato come «Dalla tua regione» (scelta di Cirano, 20.10.2026): foto
                piena in verticale, pannello scuro trasparente e sfocato in basso con rubrica e titolo.
                Tutta la card e' il link. */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-[22px] gap-y-6">
              {blocco.map(v => (
                <Link key={v.s} href={`/news/${v.s}`} className="group relative block aspect-[4/5] overflow-hidden rounded-2xl bg-night focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                  {v.i && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img {...imgProps(v.i, sizesCover(v.fr, 0.8, [['(min-width: 1024px)', 300, 'px'], ['(min-width: 640px)', 50, 'vw'], [null, 100, 'vw']]), [480, 640, 800, 960, 1200, 1600])} alt="" loading="lazy" decoding="async"
                      style={v.p ? { objectPosition: v.p } : undefined}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105" />
                  )}
                  <div className="absolute left-2.5 right-2.5 bottom-2.5 rounded-xl border border-white/10 bg-[rgba(15,15,15,.58)] px-3.5 py-3 text-white backdrop-blur-md">
                    {v.c && <span className="block font-sans font-bold text-[11px] leading-none tracking-[.1em] uppercase text-[#ff9aa8]">{v.c.replace(/\s*\([^)]*\)\s*$/, '')}</span>}
                    <h4 className="font-cooper font-bold text-[16px] leading-[1.25] mt-1.5 line-clamp-4">{v.t}</h4>
                    <span className="sr-only">{leggi}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
          {/* Banner tra un blocco e l'altro: fascia grigia a tutta pagina, con
              almeno 100px di stacco sopra e sotto dalle notizie. */}
          {bi < blocchi.length - 1 && (
            <section className="bg-line py-10 my-[100px]">
              <div className="container-tt">
                <BannerSlot slot="articolo-continua" variant="leaderboard" lang={lang} label="bottom" />
              </div>
            </section>
          )}
        </Fragment>
      ))}
      {mostrati < lista.length && (
        <div className="container-tt text-center mt-10">
          <button type="button" onClick={() => setMostrati(m => m + PAGINA)} className="btn-red">
            {BTN[lang] || BTN.it}
          </button>
        </div>
      )}
    </section>
  )
}
