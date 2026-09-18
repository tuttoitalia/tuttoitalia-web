'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { usePathname } from 'next/navigation'
import { langFromPath, type Lang } from '@/lib/i18n'
import ChiediChat from '@/components/ChiediChat'

type Voce = { s: string; t: string; c: string; d: string; l: string; i: string }

const L: Record<Lang, { chiedi: string; cerca: string; ph: string; ris: (n: number) => string; nessuno: string }> = {
  it: { chiedi: 'Chiedi a Tuttoitalia', cerca: 'Cerca tra gli articoli', ph: 'Cerca articoli, rubriche…', ris: n => `${n} risultati`, nessuno: 'Nessun risultato' },
  de: { chiedi: 'Frag Tuttoitalia', cerca: 'In den Artikeln suchen', ph: 'Artikel, Rubriken suchen…', ris: n => `${n} Ergebnisse`, nessuno: 'Keine Ergebnisse' },
  fr: { chiedi: 'Demande à Tuttoitalia', cerca: 'Chercher dans les articles', ph: 'Rechercher articles, rubriques…', ris: n => `${n} résultats`, nessuno: 'Aucun résultat' },
  en: { chiedi: 'Ask Tuttoitalia', cerca: 'Search the articles', ph: 'Search articles, sections…', ris: n => `${n} results`, nessuno: 'No results' },
}

export default function RicercaClient() {
  const pathname = usePathname()
  const lang = langFromPath(pathname || '/')
  const t = L[lang] || L.it
  const [q, setQ] = useState('')
  const [index, setIndex] = useState<Voce[] | null>(null)
  // Quando c'è una conversazione in corso la chat occupa tutta la pagina e la
  // ricerca articoli si nasconde (la chat resta montata: cambiano solo le classi).
  const [chatActive, setChatActive] = useState(false)

  useEffect(() => {
    fetch('/search-index.json').then(r => r.json()).then(setIndex).catch(() => setIndex([]))
  }, [])

  const risultati = useMemo(() => {
    if (!index || q.trim().length < 2) return []
    const term = q.trim().toLowerCase()
    // Solo articoli nella lingua corrente del sito, dal più recente al meno
    // recente (la data d è ISO, quindi si ordina come stringa decrescente).
    return index
      .filter(v => v.l === lang && (v.t.toLowerCase().includes(term) || v.c.toLowerCase().includes(term)))
      .sort((a, b) => (b.d || '').localeCompare(a.d || ''))
      .slice(0, 30)
  }, [index, q, lang])

  return (
    <div className="container-tt py-8 min-h-[60vh]">
      {/* Due colonne (chat + ricerca); a tutta pagina quando si dialoga */}
      <div className={chatActive ? 'block' : 'grid lg:grid-cols-2 gap-y-12'}>
        {/* ── Sinistra: Chiedi a Tuttoitalia (chat) ── */}
        <section className={chatActive ? '' : 'lg:pr-12'}>
          <div className="bordered-title"><h1 className="bt-heading text-[24px]">{t.chiedi}</h1></div>
          <ChiediChat lang={lang} onActiveChange={setChatActive} />
        </section>

        {/* ── Destra: ricerca tra gli articoli (nascosta durante la conversazione) ── */}
        <section className={`lg:pl-12 lg:border-l lg:border-line lg:shadow-[-18px_0_24px_-22px_rgba(0,0,0,0.35)] ${chatActive ? 'hidden' : ''}`}>
          <div className="bordered-title"><h2 className="bt-heading text-[24px]">{t.cerca}</h2></div>
          <input
            type="search" value={q} onChange={e => setQ(e.target.value)}
            placeholder={t.ph}
            className="w-full h-[54px] px-5 font-sans text-[17px] text-ink bg-card border border-line rounded-lg outline-none focus:border-primary"
          />
          {q.trim().length >= 2 && (
            <p className="meta-text mt-3">{risultati.length ? t.ris(risultati.length) : t.nessuno}</p>
          )}
          <div className="mt-6 space-y-5">
            {risultati.map(v => (
              <Link key={v.s} href={`/news/${v.s}`} className="flex items-start gap-5 border-b border-line pb-5 group">
                {v.i && (
                  <span className="w-[120px] h-[90px] flex-none block zoom-foto">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={v.i} alt="" loading="lazy" className="w-full h-full object-cover" />
                  </span>
                )}
                <span>
                  {v.c && <span className="uppercase-cat block !no-underline opacity-60">{v.c}</span>}
                  <span className="font-cooper font-semibold text-[17px] leading-[22px] text-ink group-hover:text-primary transition-colors">{v.t}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
