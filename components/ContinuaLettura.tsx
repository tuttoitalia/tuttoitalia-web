'use client'

import Link from '@/components/Link'
import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { imgProps, sizesCover } from '@/lib/img'
import { sfondoSfocato } from '@/lib/foto-card'
import BannerSlot from '@/components/BannerSlot'
import { fmtData, type Lang } from '@/lib/i18n'

// "Continua con la lettura" a caricamento progressivo: 12 notizie, un banner,
// altre 12, poi un bottone "Continua" che carica altre notizie a pagine di 24,
// con una pubblicità in mezzo a ogni pagina. Legge l'elenco articoli dal
// public/continua-<lingua>.json (generato al build da build-search-index.mjs).
type Voce = { s: string; t: string; c: string; d: string; l: string; i: string; w?: number; r?: string; p?: string; z?: number; fr?: number; sc?: number }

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
            {/* Griglia a due colonne su telefono, quattro su computer (variante C, scelta di Cirano
                il 26.10.2026): foto piccola 4:3, rubrica rossa, titolo su tre righe e data.
                Tutta la card e' il link. */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3.5 sm:gap-x-[22px] gap-y-6 sm:gap-y-8">
              {blocco.map(v => (
                <Link key={v.s} href={`/news/${v.s}`} className="group flex flex-col min-w-0 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                  <span className="block relative aspect-[4/3] overflow-hidden rounded-xl bg-line">
                    {/* zoom scelto nel gestionale (v.z, 0,8-3, 05.11.2026): sotto il 100% la foto si rimpicciolisce
                        attorno al punto scelto e dietro la stessa foto sfocata riempie i bordi, come nell'anteprima */}
                    {v.i && v.z && v.z < 1 && !v.sc && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img {...imgProps(v.i, '160px', [320])} alt="" aria-hidden loading="lazy" decoding="async"
                        style={{ objectPosition: v.p || '50% 50%' }}
                        className="absolute inset-0 w-full h-full object-cover scale-110 blur-[14px]" />
                    )}
                    {v.i && (
                      <span className={`absolute inset-0 block ${v.z && v.z < 1 && !v.sc ? 'overflow-hidden rounded-lg' : ''}`}
                        style={v.z && !v.sc ? { scale: String(v.z), transformOrigin: v.p || '50% 50%' } : undefined}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img {...imgProps(v.i, sizesCover(v.fr, 4 / 3, [['(min-width: 1024px)', 300, 'px'], [null, 50, 'vw']]), [320, 480, 640, 800, 960])} alt="" loading="lazy" decoding="async"
                        // foto intera rimpicciolita (09.12.2026): contain piu' scale, sfondo sfocato intorno
                        style={v.sc ? { objectPosition: v.p || '50% 50%', objectFit: 'contain', scale: String(v.sc), transformOrigin: v.p || '50% 50%', backgroundImage: sfondoSfocato(v.i), backgroundSize: 'cover', backgroundPosition: 'center' } : v.p ? { objectPosition: v.p } : undefined}
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105" />
                      </span>
                    )}
                  </span>
                  {v.c && <span className="block mt-2.5 font-sans font-bold text-[10.5px] sm:text-[11px] leading-none tracking-[.1em] uppercase text-primary truncate">{v.c.replace(/\s*\([^)]*\)\s*$/, '')}</span>}
                  <h4 className="font-cooper font-bold text-[16px] sm:text-[17px] leading-[1.22] text-ink mt-1.5 line-clamp-3 group-hover:text-primary transition-colors">{v.t}</h4>
                  {v.d && <span className="meta-text !text-[11.5px] sm:!text-[12px] mt-1.5">{fmtData(v.d, lang as Lang)}</span>}
                  <span className="sr-only">{leggi}</span>
                </Link>
              ))}
            </div>
          </div>
          {/* Banner tra un blocco e l'altro: fascia grigia a tutta pagina, con
              almeno 100px di stacco sopra e sotto dalle notizie. */}
          {bi < blocchi.length - 1 && (
            <section className="bg-[rgb(var(--adfill))] py-10 my-[100px]">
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
