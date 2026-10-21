'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { usePathname } from 'next/navigation'
import { langFromPath, type Lang } from '@/lib/i18n'
import ChiediChat from '@/components/ChiediChat'

type Voce = { s: string; t: string; c: string; d: string; l: string; i: string; k?: string; u?: string; fut?: boolean }
// Scheda evento (public/search-eventi.json, scripts/build-search-index.mjs): u = indirizzo nella lingua
type VoceEvento = { s: string; u: string; t: string; d: string; f: string; cy: string; l: string; i: string; k: string }

// Minuscolo e SENZA accenti, così "caffè" e "caffe" combaciano.
const norm = (s: string) => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

const L: Record<Lang, { chiedi: string; cerca: string; ph: string; ris: (n: number) => string; nessuno: string; evento: string; inProgramma: string }> = {
  it: { chiedi: 'Hai una domanda?', cerca: 'Cerca su www.tuttoitalia.ch', ph: 'Cerca articoli, eventi, rubriche…', ris: n => `${n} risultati`, nessuno: 'Nessun risultato', evento: 'Evento', inProgramma: 'In programma' },
  de: { chiedi: 'Hast du eine Frage?', cerca: 'Auf www.tuttoitalia.ch suchen', ph: 'Artikel, Veranstaltungen, Rubriken suchen…', ris: n => `${n} Ergebnisse`, nessuno: 'Keine Ergebnisse', evento: 'Veranstaltung', inProgramma: 'Demnächst' },
  fr: { chiedi: 'Vous avez une question ?', cerca: 'Rechercher sur www.tuttoitalia.ch', ph: 'Rechercher articles, événements, rubriques…', ris: n => `${n} résultats`, nessuno: 'Aucun résultat', evento: 'Événement', inProgramma: 'À venir' },
  en: { chiedi: 'Have a question?', cerca: 'Search www.tuttoitalia.ch', ph: 'Search articles, events, sections…', ris: n => `${n} results`, nessuno: 'No results', evento: 'Event', inProgramma: 'Coming up' },
}
const dataBreve = (d: string) => (d ? d.slice(0, 10).split('-').reverse().join('.') : '')

export default function RicercaClient() {
  const pathname = usePathname()
  const lang = langFromPath(pathname || '/')
  const t = L[lang] || L.it
  const [q, setQ] = useState('')
  // ?q=parola nell'indirizzo (redirect delle vecchie pagine Webflow, link esterni)
  useEffect(() => {
    try { const v = new URLSearchParams(window.location.search).get('q'); if (v) setQ(v) } catch { /* niente */ }
  }, [])
  const [index, setIndex] = useState<Voce[] | null>(null)
  // Quando c'è una conversazione in corso la chat occupa tutta la pagina e la
  // ricerca articoli si nasconde (la chat resta montata: cambiano solo le classi).
  const [chatActive, setChatActive] = useState(false)

  useEffect(() => {
    // Articoli + schede evento: un evento che manca (file non ancora generato) non blocca gli articoli
    const oggi = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' })
    Promise.all([
      fetch('/search-index.json').then(r => r.json()).catch(() => []),
      fetch('/search-eventi.json').then(r => r.json()).catch(() => []),
    ]).then(([art, ev]: [Voce[], VoceEvento[]]) => {
      const eventi: Voce[] = (Array.isArray(ev) ? ev : []).map(e => {
        const futuro = (e.f || e.d) >= oggi
        return {
          s: e.u, u: e.u, t: e.t, l: e.l, i: e.i, k: e.k, d: e.d, fut: futuro,
          c: [futuro ? `${(L[e.l as Lang] || L.it).evento} · ${(L[e.l as Lang] || L.it).inProgramma}` : (L[e.l as Lang] || L.it).evento, dataBreve(e.d), e.cy].filter(Boolean).join(' · '),
        }
      })
      setIndex([...(Array.isArray(art) ? art : []), ...eventi])
    }).catch(() => setIndex([]))
  }, [])

  const risultati = useMemo(() => {
    if (!index || q.trim().length < 2) return []
    // Ogni parola della domanda deve comparire nel TESTO CERCABILE dell'articolo
    // (titolo + sottotitolo + tag + categoria + estratto del corpo). Così "caffè"
    // trova tutti gli articoli che parlano di caffè, non solo quelli col titolo.
    const parole = norm(q).split(/[^a-z0-9]+/).filter(w => w.length >= 2)
    if (!parole.length) return []
    // Parole INTERE, non pezzi di parola ("piero" non trova "pierobon").
    const esc = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const intera = (w: string) => new RegExp(`(^|[^a-z0-9])${esc(w)}([^a-z0-9]|$)`)
    const reParole = parole.map(intera)
    // Frase esatta (con 2+ parole): "del piero" deve trovare Del Piero, non ogni articolo
    // che contiene "del" e un "Piero" qualsiasi (es. Piero Barone de Il Volo).
    const reFrase = parole.length > 1 ? new RegExp(`(^|[^a-z0-9])${parole.map(esc).join('[^a-z0-9]+')}([^a-z0-9]|$)`) : null
    const conFrase: { v: Voce; score: number }[] = []
    const out: { v: Voce; score: number }[] = []
    for (const v of index) {
      if (v.l !== lang) continue
      const cercabile = v.k || norm(`${v.t} ${v.c}`)
      const nt = norm(v.t)
      // evento in programma: sempre in cima, sopra articoli ed eventi passati
      const bonus = v.fut ? 1000 : 0
      if (reFrase && reFrase.test(cercabile)) {
        // frase nel TITOLO = piu' pertinente
        conFrase.push({ v, score: (reFrase.test(nt) ? 100 : 50) + bonus })
        continue
      }
      if (!reParole.every(r => r.test(cercabile))) continue
      // punteggio: le parole che compaiono nel TITOLO contano di più (risultati più pertinenti in alto)
      out.push({ v, score: reParole.filter(r => r.test(nt)).length + bonus })
    }
    const ordina = (l: { v: Voce; score: number }[]) => l.sort((a, b) => (b.score - a.score) || (b.v.d || '').localeCompare(a.v.d || ''))
    // 2 parole (di solito un nome: "Del Piero", "Il Volo"): se il nome esatto c'e', SOLO quelli.
    // 3+ parole ("eros ramazzotti zurigo"): prima la frase esatta, poi gli articoli con tutte le parole.
    const scelti = conFrase.length && parole.length === 2 ? ordina(conFrase) : [...ordina(conFrase), ...ordina(out)]
    return scelti.slice(0, 30).map(x => x.v)
  }, [index, q, lang])

  return (
    <div className="container-tt py-8 min-h-[60vh]">
      {/* Due colonne (chat + ricerca); a tutta pagina quando si dialoga */}
      <div className={chatActive ? 'block' : 'grid lg:grid-cols-2 gap-y-12'}>
        {/* ── Sinistra: ricerca tra gli articoli (nascosta durante la conversazione) ── */}
        <section className={chatActive ? 'hidden' : 'lg:pr-12'}>
          <div className="bordered-title"><h1 className="bt-heading text-[24px]">{t.cerca}</h1></div>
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
              <Link key={v.s} href={v.u || `/news/${v.s}`} className="flex items-start gap-5 border-b border-line pb-5 group">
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

        {/* ── Destra: Hai una domanda? (chat), a tutta pagina quando si dialoga ── */}
        <section className={chatActive ? '' : 'lg:pl-12 lg:border-l lg:border-line lg:shadow-[-18px_0_24px_-22px_rgba(0,0,0,0.35)]'}>
          <div className="bordered-title"><h2 className="bt-heading text-[24px]">{t.chiedi}</h2></div>
          <ChiediChat lang={lang} onActiveChange={setChatActive} />
        </section>
      </div>
    </div>
  )
}
