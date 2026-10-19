'use client'

import Link from 'next/link'
import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { imgProps } from '@/lib/img'
import BannerSlot from '@/components/BannerSlot'

// "Continua con la lettura" a caricamento progressivo: 12 notizie, un banner,
// altre 12, poi un bottone "Continua" che carica altre notizie a pagine di 24,
// con una pubblicità in mezzo a ogni pagina. Legge l'elenco articoli dal
// public/continua-<lingua>.json (generato al build da build-search-index.mjs).
type Voce = { s: string; t: string; c: string; d: string; l: string; i: string; w?: number; r?: string }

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
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-[37px] gap-y-10">
              {blocco.map(v => (
                <article key={v.s}>
                  <Link href={`/news/${v.s}`} className="block zoom-foto">
                    {v.i && (
                      // eslint-disable-next-line @next/next/no-img-element
                      // Su telefono la foto e' larga tutto lo schermo (prima "50vw": arrivava al massimo la
                      // versione da 480 px, sgranata). Foto piccole (v.w): mai oltre la loro misura reale,
                      // intere e centrate, senza ingrandimenti.
                      <img {...imgProps(v.i, '(min-width: 1024px) 260px, (min-width: 640px) 50vw, 100vw', [320, 480, 640, 960])} alt={v.t} loading="lazy"
                        className={v.w ? 'block mx-auto h-auto max-w-full' : 'w-full aspect-[3/2] object-cover'}
                        style={v.w ? { width: v.w } : undefined} />
                    )}
                  </Link>
                  {/* etichetta della rubrica cliccabile: porta alla pagina della rubrica */}
                  {v.c && (v.r
                    ? <Link href={`/rubrica/${v.r}`} className="uppercase-cat block mt-3 w-fit hover:underline">{v.c.replace(/\s*\([^)]*\)\s*$/, '')}</Link>
                    : <span className="uppercase-cat block mt-3">{v.c.replace(/\s*\([^)]*\)\s*$/, '')}</span>)}
                  <Link href={`/news/${v.s}`} className="block group">
                    <h4 className="font-cooper font-semibold text-ink text-[18px] leading-6 mt-1.5 mb-2 group-hover:text-primary transition-colors line-clamp-3">{v.t}</h4>
                  </Link>
                  <Link href={`/news/${v.s}`} className="leggi">{leggi}</Link>
                </article>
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
