'use client'

import Link from 'next/link'
import { Fragment, useEffect, useMemo, useState } from 'react'
import BannerSlot from '@/components/BannerSlot'

// "Continua con la lettura" a caricamento progressivo: 12 notizie, un banner,
// altre 12, poi un bottone "Continua" che carica altre notizie a pagine di 24,
// con una pubblicità in mezzo a ogni pagina. Legge l'elenco articoli dal
// search-index.json (già generato al build) e lo filtra per lingua.
type Voce = { s: string; t: string; c: string; d: string; l: string; i: string }

const PAGINA = 24
const META = 12 // dopo quante notizie mettere la pubblicità (metà pagina)

const BTN: Record<string, string> = { it: 'Continua', de: 'Weiter', fr: 'Continuer', en: 'Load more' }

export default function ContinuaLettura({ lang, escludi, titolo, leggi }: {
  lang: string; escludi: string[]; titolo: string; leggi: string
}) {
  const [tutte, setTutte] = useState<Voce[] | null>(null)
  const [mostrati, setMostrati] = useState(PAGINA)

  useEffect(() => {
    let alive = true
    fetch('/search-index.json').then(r => r.json()).then((d: Voce[]) => { if (alive) setTutte(Array.isArray(d) ? d : []) }).catch(() => { if (alive) setTutte([]) })
    return () => { alive = false }
  }, [])

  const lista = useMemo(() => {
    if (!tutte) return []
    const esc = new Set(escludi)
    return tutte
      .filter(v => v.l === lang && !esc.has(v.s))
      .sort((a, b) => (b.d || '').localeCompare(a.d || ''))
  }, [tutte, lang, escludi])

  if (!tutte || lista.length === 0) return null

  const visibili = lista.slice(0, mostrati)

  return (
    <section className="container-tt mt-12 mb-6">
      <div className="bordered-title"><h3 className="bt-heading">{titolo}</h3></div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-[37px] gap-y-10">
        {visibili.map((v, i) => (
          <Fragment key={v.s}>
            <article>
              <Link href={`/news/${v.s}`} className="block zoom-foto">
                {v.i && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={v.i} alt={v.t} loading="lazy" className="w-full aspect-[3/2] object-cover" />
                )}
              </Link>
              {v.c && <span className="uppercase-cat block mt-3">{v.c.replace(/\s*\([^)]*\)\s*$/, '')}</span>}
              <Link href={`/news/${v.s}`} className="block group">
                <h4 className="font-cooper font-semibold text-ink text-[18px] leading-6 mt-1.5 mb-2 group-hover:text-primary transition-colors line-clamp-3">{v.t}</h4>
              </Link>
              <Link href={`/news/${v.s}`} className="leggi">{leggi}</Link>
            </article>
            {/* pubblicità in mezzo a ogni pagina da 24 (dopo la 12ª di ogni pagina) */}
            {(i + 1) % PAGINA === META && (i + 1) < visibili.length && (
              <div className="sm:col-span-2 lg:col-span-4 bg-line py-8 my-2">
                <BannerSlot slot="articolo-continua" variant="leaderboard" lang={lang} label="bottom" />
              </div>
            )}
          </Fragment>
        ))}
      </div>
      {mostrati < lista.length && (
        <div className="text-center mt-10">
          <button type="button" onClick={() => setMostrati(m => m + PAGINA)} className="btn-red">
            {BTN[lang] || BTN.it}
          </button>
        </div>
      )}
    </section>
  )
}
