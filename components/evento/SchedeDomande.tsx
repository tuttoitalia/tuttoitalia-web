'use client'

import { useEffect, useState, type ReactNode } from 'react'
import type { Lang } from '@/lib/i18n'

// Riquadro unico «Domande e voti» della scheda evento (proposta B scelta da Cirano, 20.10.2026):
// in alto il titolo e tre schede a segmenti (Domande frequenti, Chiedi, Dai lettori), a destra
// una colonna fissa col voto dei lettori. Le domande frequenti arrivano gia' scritte nell'HTML
// (servono a Google), le altre schede si mostrano solo quando si sceglie.

const TS: Record<Lang, { titolo: string; faq: string; chiedi: string; lettori: string }> = {
  it: { titolo: 'Domande e voti', faq: 'Domande frequenti', chiedi: 'Chiedi', lettori: 'Dai lettori' },
  de: { titolo: 'Fragen und Bewertungen', faq: 'Häufige Fragen', chiedi: 'Fragen', lettori: 'Von Lesern' },
  fr: { titolo: 'Questions et notes', faq: 'Questions fréquentes', chiedi: 'Demander', lettori: 'Des lecteurs' },
  en: { titolo: 'Questions and ratings', faq: 'FAQ', chiedi: 'Ask', lettori: 'From readers' },
}
type Scheda = 'faq' | 'chiedi' | 'lettori'

export default function SchedeDomande({ lang, sopra, nFaq, faq, chiedi, lettori, voto }: {
  lang: Lang; sopra: string; nFaq: number; faq: ReactNode; chiedi: ReactNode; lettori: ReactNode; voto: ReactNode
}) {
  const t = TS[lang]
  const [scheda, setScheda] = useState<Scheda>(nFaq ? 'faq' : 'chiedi')
  const [nLettori, setNLettori] = useState<number | null>(null)
  // il numero di domande e commenti pubblicati lo dice la scheda «Dai lettori» quando li ha letti
  useEffect(() => {
    const f = (ev: Event) => setNLettori((ev as CustomEvent<number>).detail)
    window.addEventListener('domande-lettori', f)
    return () => window.removeEventListener('domande-lettori', f)
  }, [])
  // dal modulo «Pubblica una domanda»: appena pubblicata si va a vederla
  useEffect(() => {
    const f = () => setScheda('lettori')
    window.addEventListener('domanda-pubblicata', f)
    return () => window.removeEventListener('domanda-pubblicata', f)
  }, [])

  const voci: { id: Scheda; testo: string; n?: number | null }[] = [
    ...(nFaq ? [{ id: 'faq' as const, testo: t.faq, n: nFaq }] : []),
    { id: 'chiedi', testo: t.chiedi },
    { id: 'lettori', testo: t.lettori, n: nLettori },
  ]

  return (
    <section aria-labelledby="ev-dv-titolo" className="mt-14 rounded-[18px] border border-line bg-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 sm:px-6 py-4 border-b border-line">
        <div>
          <p className="font-sans font-bold text-[11.5px] tracking-[.14em] uppercase text-[#c8102e] dark:text-primary">{sopra}</p>
          <h2 id="ev-dv-titolo" className="font-sans font-extrabold text-ink text-[22px] tracking-[-.025em] mt-0.5">{t.titolo}</h2>
        </div>
        <div role="tablist" aria-label={t.titolo} className="inline-flex flex-wrap gap-0.5 rounded-[12px] bg-[#f4f2ed] dark:bg-[rgb(var(--bg))] p-1">
          {voci.map(v => (
            <button key={v.id} type="button" role="tab" aria-selected={scheda === v.id} aria-controls={`ev-dv-${v.id}`} onClick={() => setScheda(v.id)}
              className={`h-[36px] px-3.5 rounded-[9px] font-sans font-semibold text-[13.5px] transition-colors ${scheda === v.id ? 'bg-card text-ink shadow-[0_1px_3px_rgba(0,0,0,.12)]' : 'text-corpo hover:text-ink'}`}>
              {v.testo}{v.n ? <span className="ml-1.5 text-meta font-medium">{v.n}</span> : null}
            </button>
          ))}
        </div>
      </div>
      <div className="grid lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0">
          <div id="ev-dv-faq" role="tabpanel" hidden={scheda !== 'faq'}>{faq}</div>
          <div id="ev-dv-chiedi" role="tabpanel" hidden={scheda !== 'chiedi'} className="px-5 sm:px-6 py-5">{chiedi}</div>
          <div id="ev-dv-lettori" role="tabpanel" hidden={scheda !== 'lettori'} className="px-5 sm:px-6 py-5">{lettori}</div>
        </div>
        <aside className="border-t lg:border-t-0 lg:border-l border-line bg-[#fcfbf8] dark:bg-white/[.02] p-5 sm:p-6">{voto}</aside>
      </div>
    </section>
  )
}
