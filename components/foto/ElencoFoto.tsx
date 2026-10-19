'use client'

import { useEffect, useMemo, useState } from 'react'
import { imgProps } from '@/lib/img'
import type { VoceFoto } from '@/lib/foto'

// Elenco delle gallerie: bottoni per anno, ricerca (titolo, tag, città, rubrica, senza badare ad
// accenti e maiuscole), tag cliccabili che diventano la ricerca. Anno e ricerca restano
// nell'indirizzo (?anno=2026&q=...): si possono condividere e il tasto indietro li ritrova.
export type TestiElenco = {
  cerca: string; cercaLabel: string; tutti: string; una: string; molte: string
  nessuna: string; nessunaSub: string; altre: string; foto: string; filtroAnno: string; locale: string; indietro: string
}

const PASSO = 48
const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')

export default function ElencoFoto({ voci, anni, t }: { voci: VoceFoto[]; anni: string[]; t: TestiElenco }) {
  const [q, setQ] = useState('')
  const [anno, setAnno] = useState('')
  const [quante, setQuante] = useState(PASSO)

  useEffect(() => {
    try {
      const p = new URLSearchParams(window.location.search)
      setQ(p.get('q') || '')
      const a = p.get('anno') || ''
      if (anni.includes(a)) setAnno(a)
    } catch { /* */ }
  }, [anni])
  useEffect(() => {
    const u = new URL(window.location.href)
    if (q.trim()) u.searchParams.set('q', q.trim()); else u.searchParams.delete('q')
    if (anno) u.searchParams.set('anno', anno); else u.searchParams.delete('anno')
    window.history.replaceState(null, '', u.toString())
    setQuante(PASSO)
  }, [q, anno])

  const lista = useMemo(() => {
    const parole = norm(q).split(/\s+/).filter(Boolean)
    return voci.filter(v => {
      if (anno && v.anno !== anno) return false
      if (!parole.length) return true
      const testo = norm(`${v.titolo} ${v.categoria || ''} ${v.anno || ''} ${v.citta.join(' ')} ${v.tag.map(x => x.name).join(' ')} ${v.parole}`)
      return parole.every(p => testo.includes(p))
    })
  }, [voci, q, anno])
  // Torna indietro: alla pagina da cui si e' arrivati (es. la galleria da cui si e' toccato un tag),
  // altrimenti all'elenco completo senza filtri
  function tornaIndietro() {
    let dalSito = false
    try { dalSito = !!document.referrer && new URL(document.referrer).origin === window.location.origin } catch { /* */ }
    if (dalSito && window.history.length > 1) window.history.back()
    else { setQ(''); setAnno('') }
  }
  const fotoTrovate = lista.reduce((s, v) => s + v.numero, 0)
  const fmt = (x: number) => x.toLocaleString(t.locale)
  const dataL = (d: string | null) => (d ? new Date(`${d}T12:00:00`).toLocaleDateString(t.locale, { day: 'numeric', month: 'long', year: 'numeric' }) : '')

  const chip = (attivo: boolean) => `shrink-0 rounded-full border px-3.5 py-2 font-sans text-[14px] leading-none transition-colors ${attivo ? 'bg-ink text-page border-ink' : 'bg-card text-ink border-line hover:border-ink'}`

  return (
    <>
      <div className="sticky top-[var(--hdr-h,64px)] z-20 -mx-4 px-4 sm:mx-0 sm:px-0 py-3 bg-page/95 backdrop-blur border-b border-line">
        <label className="relative block">
          <span className="sr-only">{t.cercaLabel}</span>
          <svg aria-hidden viewBox="0 0 24 24" className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-meta" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={t.cerca} enterKeyHint="search"
            className="w-full rounded-full border border-line bg-card pl-11 pr-4 py-3 font-sans text-[16px] text-ink placeholder:text-meta focus:outline-none focus:border-primary" />
        </label>
        {anni.length > 1 && (
          <div role="group" aria-label={t.filtroAnno} className="flex gap-2 overflow-x-auto no-scrollbar mt-2.5 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
            <button type="button" onClick={() => setAnno('')} aria-pressed={!anno} className={chip(!anno)}>{t.tutti}</button>
            {anni.map(a => <button key={a} type="button" onClick={() => setAnno(anno === a ? '' : a)} aria-pressed={anno === a} className={chip(anno === a)}>{a}</button>)}
          </div>
        )}
      </div>
      {(q.trim() || anno) && (
        <button type="button" onClick={tornaIndietro}
          className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-ink text-ink font-sans font-semibold text-[14px] px-4 py-2 hover:border-primary hover:text-primary">
          <span aria-hidden>‹</span> {t.indietro}
        </button>
      )}
      <p className="font-sans text-[14px] text-meta mt-4" aria-live="polite">
        {lista.length === 1 ? t.una : t.molte.replace('{n}', fmt(lista.length))} · {fmt(fotoTrovate)} {t.foto}
      </p>

      {lista.length === 0 ? (
        <div className="rounded-2xl border border-line bg-card px-5 py-8 text-center mt-4">
          <p className="font-cooper font-semibold text-ink text-[19px]">{t.nessuna}</p>
          <p className="font-sans text-corpo text-[15px] mt-1.5">{t.nessunaSub}</p>
        </div>
      ) : (
        <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-[30px] gap-y-10 mt-4">
          {lista.slice(0, quante).map((v, i) => (
            <li key={v.chiave}>
              <a href={v.href} className="group block">
                <div className="aspect-[4/3] overflow-hidden rounded-xl bg-line/50">
                  {v.copertina && /* eslint-disable-next-line @next/next/no-img-element */
                    <img {...imgProps(v.copertina, '(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw', [480, 640, 960])}
                      alt={[v.titolo, v.citta.join(', '), v.anno].filter(Boolean).join(', ')}
                      loading={i < 6 ? 'eager' : 'lazy'} decoding="async" className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300" />}
                </div>
                <h2 className="card-title mt-3 line-clamp-2 group-hover:text-primary">{v.titolo}</h2>
                <p className="font-sans text-[14px] text-corpo mt-1">{[`${fmt(v.numero)} ${t.foto}`, v.citta[0], v.categoria, dataL(v.data)].filter(Boolean).join(' · ')}</p>
              </a>
              {v.tag.length > 0 && (
                <ul className="flex flex-wrap gap-1.5 mt-2.5">
                  {v.tag.slice(0, 4).map(x => (
                    <li key={x.name}>
                      <button type="button" onClick={() => { setQ(x.name); setAnno(''); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
                        className="rounded-full border border-line bg-card px-2.5 py-1 font-sans text-[13px] text-corpo hover:border-ink hover:text-ink">
                        {x.name}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}
      {lista.length > quante && (
        <div className="text-center mt-10">
          <button type="button" onClick={() => setQuante(x => x + PASSO)}
            className="rounded-full border border-ink text-ink font-sans font-semibold text-[15px] px-6 py-2.5 hover:border-primary hover:text-primary">
            {t.altre}
          </button>
        </div>
      )}
    </>
  )
}
