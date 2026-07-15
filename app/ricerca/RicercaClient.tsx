'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'

type Voce = { s: string; t: string; c: string; d: string; l: string; i: string }

export default function RicercaClient() {
  const [q, setQ] = useState('')
  const [index, setIndex] = useState<Voce[] | null>(null)

  useEffect(() => {
    fetch('/search-index.json')
      .then(r => r.json())
      .then(setIndex)
      .catch(() => setIndex([]))
  }, [])

  const risultati = useMemo(() => {
    if (!index || q.trim().length < 2) return []
    const term = q.trim().toLowerCase()
    return index.filter(v => v.t.toLowerCase().includes(term) || v.c.toLowerCase().includes(term)).slice(0, 30)
  }, [index, q])

  return (
    <div className="container-tt py-8 min-h-[50vh]">
      <div className="bordered-title"><h1 className="bt-heading text-[26px]">Ricerca</h1></div>
      <div className="max-w-[720px]">
        <input
          autoFocus type="search" value={q} onChange={e => setQ(e.target.value)}
          placeholder="Cerca articoli, rubriche…"
          className="w-full h-[54px] px-5 font-sans text-[17px] text-ink bg-white border border-night outline-none focus:border-primary"
        />
        {q.trim().length >= 2 && (
          <p className="meta-text mt-3">{risultati.length} risultati</p>
        )}
        <div className="mt-6 space-y-5">
          {risultati.map(v => (
            <Link key={v.s} href={`/news/${v.s}/`} className="flex items-start gap-5 border-b border-line pb-5 group">
              {v.i && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={v.i} alt="" loading="lazy" className="w-[120px] h-[90px] object-cover flex-none" />
              )}
              <span>
                {v.c && <span className="uppercase-cat block !no-underline opacity-60">{v.c}</span>}
                <span className="font-cooper font-semibold text-[17px] leading-[22px] text-ink group-hover:text-primary transition-colors">{v.t}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
