'use client'
import '@/lib/primo-del-mese'
import { useEffect, useMemo, useRef, useState } from 'react'
import Link from '@/components/Link'
import dynamic from 'next/dynamic'
import { createContext, useContext } from 'react'
import type { Lang } from '@/lib/i18n'
import { TE, LOCALE, eventoPathL, dataConGiornoEv, dataRigaEv, meseAnnoEv, oraEv, nomeCitta, nomeCittaFiltro, nomiCitta, nomePaese, nomeCategoria, luogoEv } from '@/lib/eventi-i18n'
import LinkBreveRicerca from '@/components/eventi/LinkBreveRicerca'
import { bandieraSrc } from '@/lib/bandiere'
import { stileFotoCentrata } from '@/lib/foto-focus'
import { imgProps, sizesCover } from '@/lib/img'
import type { Evento } from '@/lib/eventi'
import { attrBiglietti } from '@/lib/biglietti-click'
import AvvisoArtista from '@/components/eventi/AvvisoArtista'

// La mappa (Leaflet) va solo lato client: import dinamico senza SSR.
const EventiMappa = dynamic(() => import('./EventiMappa'), { ssr: false })

// Grafica ispirata al Calendario Eventi di concorsi.tuttoitalia.ch:
// hero verde + ricerca + chip filtro (categoria/città/paese) + 3 viste (lista/griglia/calendario).
// Stile gold per i Media Partner. Tutto interattivo lato client.

// Lingua della pagina (/eventi, /de/eventi...): la leggono le card senza passarla di mano in mano.
const LinguaCtx = createContext<Lang>('it')

// Categorie accese all'apertura del calendario (come il calendario di Base44).
const CATEGORIE_INIZIALI = ['Concerto', 'Spettacolo comico']
const pad2 = (n: number) => String(n).padStart(2, '0')
const plain = (html: string | null, max = 170) => {
  if (!html) return ''
  const t = html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim()
  return t.length > max ? t.slice(0, max - 1).trimEnd() + '…' : t
}
function raggruppaPerMese(list: Evento[], lang: Lang) {
  const g = new Map<string, Evento[]>()
  for (const e of list) { const k = (e.date || '0000-00').slice(0, 7); if (!g.has(k)) g.set(k, []); g.get(k)!.push(e) }
  return [...g.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([k, ev]) => ({ k, label: meseAnnoEv(k, lang), ev }))
}

// Voce dell'indice notizie del sito (public/search-index.json)
type Notizia = { s: string; t: string; c: string; d: string; l: string; i: string; k?: string }
const normTesto = (s: string) => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
const escRe = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// h1/sottotitolo: la pagina calendario li passa costruiti sui dati (SEO "concerti italiani in Svizzera")
// Tessere dei numeri in testata: sul telefono colonne centrate dentro una tessera sola, da sm in su tessere separate
// basse con numero e parola sulla stessa riga (livello 3 «massimo», Cirano 29.10.2026)
const TESSERA = 'min-w-0 flex flex-col items-center text-center gap-1 px-1 pt-2.5 pb-2 border-line [&:not(:first-child)]:border-l sm:flex-row sm:items-baseline sm:gap-[7px] sm:text-left sm:px-3.5 sm:py-[9px] sm:border sm:rounded-[14px] sm:shadow-[0_1px_2px_rgba(20,18,15,.04),0_6px_16px_rgba(20,18,15,.05)]'
const ETICHETTA = 'block font-sans font-bold text-[9.5px] sm:text-[10.5px] tracking-[.05em] sm:tracking-[.1em] uppercase leading-[1.15] hyphens-auto sm:whitespace-nowrap'

// aggiornato: data e ora (Zurigo) della ricostruzione che ha esportato gli eventi, gia' formattate
export default function EventiCalendario({ eventi, lang = 'it', h1, h1Mondo, sottotitolo, aggiornato }: { eventi: Evento[]; lang?: Lang; h1?: string; h1Mondo?: string; sottotitolo?: string; aggiornato?: { data: string; ora: string } }) {
  const t = TE[lang]
  const [q, setQ] = useState('')
  // Filtri a scelta multipla, come sul calendario di concorsi.tuttoitalia.ch (Base44):
  // piu' categorie, paesi e citta' insieme (Concerto + Spettacolo comico...).
  // Si apre come concorsi.tuttoitalia.ch: Concerti e Spettacolo comico (quelle che ci sono), in Svizzera.
  // "Tutti" o la X sulla pillola li tolgono.
  const [cats, setCats] = useState<string[]>(
    () => CATEGORIE_INIZIALI.filter(c => eventi.some(e => e.category === c))
  )
  const [cittaSel, setCittaSel] = useState<string[]>([])
  // La pagina si chiama "Eventi italiani in Svizzera": si apre sulla Svizzera.
  // Le date all'estero (tour americani, tappe tedesche) restano a un clic
  // ("Tutti") e hanno le loro pagine per paese, ma non devono essere la prima
  // cosa che si legge qui.
  const [paesiSel, setPaesiSel] = useState<string[]>(
    () => (eventi.some(e => e.country === 'Svizzera') ? ['Svizzera'] : [])
  )
  const [vista, setVista] = useState<'lista' | 'griglia' | 'calendario' | 'mappa'>('lista')
  const [filtriAperti, setFiltriAperti] = useState(false)
  // spazio a destra nel campo di ricerca per l'icona del link breve (solo staff)
  const [spazioLink, setSpazioLink] = useState(0)
  const [calMese, setCalMese] = useState((eventi[0]?.date || '2026-08').slice(0, 7))
  const [giornoSel, setGiornoSel] = useState<string | null>(null)
  const [oggi, setOggi] = useState<string | null>(null)
  useEffect(() => { setOggi(new Date().toISOString().slice(0, 10)) }, [])
  // Lo stato del calendario vive anche nell'indirizzo: cambiando lingua (o condividendo il link)
  // si ritrova la stessa ricerca, gli stessi filtri e la stessa vista (21.10.2026).
  const [letto, setLetto] = useState(false)
  // filtri di partenza: nell'indirizzo finisce solo quello che il lettore ha cambiato
  const [partenza] = useState(() => ({ cats: CATEGORIE_INIZIALI.filter(c => eventi.some(e => e.category === c)).join('|'), paesi: eventi.some(e => e.country === 'Svizzera') ? 'Svizzera' : '' }))
  useEffect(() => {
    try {
      const u = new URLSearchParams(window.location.search)
      const lista = (k: string) => (u.get(k) || '').split('|').filter(Boolean)
      if (u.has('q')) setQ(u.get('q') || '')
      // Una ricerca nell'indirizzo senza filtri scelti cerca in tutto il calendario (Cirano, 14.12.2026)
      if ((u.get('q') || '').trim()) { if (!u.has('cat')) setCats([]); if (!u.has('paese')) setPaesiSel([]) }
      if (u.has('cat')) setCats(lista('cat'))
      if (u.has('paese')) setPaesiSel(lista('paese'))
      if (u.has('citta')) setCittaSel(lista('citta'))
      const v = u.get('vista'); if (v === 'lista' || v === 'griglia' || v === 'calendario' || v === 'mappa') setVista(v)
      if (u.get('mp') === '1') setSoloMP(true)
      if (u.get('nuovi') === '1') setSoloNuovi(true)
    } catch { /* */ }
    setLetto(true)
  }, [])
  // ?giorno=AAAA-MM-GG (dal mini calendario della rubrica Eventi): apre gli eventi di quel giorno
  useEffect(() => {
    try {
      const g = new URLSearchParams(window.location.search).get('giorno')
      if (g && /^\d{4}-\d{2}-\d{2}$/.test(g)) { setGiornoSel(g); setCalMese(g.slice(0, 7)) }
    } catch { /* */ }
  }, [])

  const conteggio = (key: keyof Evento) => {
    const m = new Map<string, number>()
    for (const e of eventi) { const v = e[key] as string | null; if (v) m.set(v, (m.get(v) || 0) + 1) }
    return [...m.entries()]
  }
  const categorie = useMemo(() => conteggio('category'), [eventi])
  const citta = useMemo(() => conteggio('city'), [eventi])
  const paesi = useMemo(() => conteggio('country'), [eventi])

  // In testata restano pochi bottoni (come su concorsi.tuttoitalia.ch): i filtri scelti,
  // ognuno con la sua X, poi Tutti, Novita' e Filtri. Tutte le possibilita' di ricerca
  // stanno nella finestra che si apre con "Filtri".
  const nNuovi = eventi.filter(e => e.nuovo).length
  const [soloNuovi, setSoloNuovi] = useState(false)
  const [soloMP, setSoloMP] = useState(false)
  useEffect(() => {
    if (!letto) return
    try {
      const u = new URLSearchParams(window.location.search)
      const metti = (k: string, v: string | null) => { if (v === null) u.delete(k); else u.set(k, v) }
      metti('q', q.trim() ? q : null)
      metti('cat', cats.join('|') === partenza.cats ? null : cats.join('|'))
      metti('paese', paesiSel.join('|') === partenza.paesi ? null : paesiSel.join('|'))
      metti('citta', cittaSel.length ? cittaSel.join('|') : null)
      metti('vista', vista !== 'lista' ? vista : null)
      metti('mp', soloMP ? '1' : null)
      metti('nuovi', soloNuovi ? '1' : null)
      const qs = u.toString()
      history.replaceState(history.state, '', window.location.pathname + (qs ? `?${qs}` : '') + window.location.hash)
    } catch { /* */ }
  }, [letto, partenza, q, cats, paesiSel, cittaSel, vista, soloMP, soloNuovi])
  const attivo = !!(cats.length || cittaSel.length || paesiSel.length || soloNuovi || soloMP || q.trim())
  // Chi comincia a scrivere con i filtri di partenza (Svizzera e categorie iniziali) cerca in tutto
  // il calendario: «geo» deve trovare anche Geolier in Germania (Cirano, 14.12.2026). I filtri
  // scelti dal lettore invece restano e si sommano alla ricerca (regola del 28.10.2026).
  const scrivi = (v: string) => {
    if (!q.trim() && v.trim() && cats.join('|') === partenza.cats && paesiSel.join('|') === partenza.paesi) { setCats([]); setPaesiSel([]) }
    setQ(v)
  }
  const azzera = () => { setCats([]); setCittaSel([]); setPaesiSel([]); setSoloNuovi(false); setSoloMP(false); setQ('') }
  // filtri scelti raggruppati per nome mostrato (piu' grafie della stessa citta' = una pillola)
  const unici = (l: string[], nome: (v: string) => string) => {
    const m = new Map<string, string[]>()
    for (const v of l) { const k = nome(v); if (!m.has(k)) m.set(k, []); m.get(k)!.push(v) }
    return [...m.entries()]
  }

  // Ricerca e filtri si sommano (28.10.2026): «morricone» con la Svizzera accesa mostra i concerti
  // di Morricone in Svizzera. Le pillole dei filtri accesi restano in vista, ognuna con la sua X.
  const filtrati = useMemo(() => {
    const s = q.trim().toLowerCase()
    return eventi.filter(e => {
      if (s && !testoEvento(e, lang).includes(s)) return false
      if (!passaCategoria(e, cats)) return false
      if (cittaSel.length && !cittaSel.includes(e.city || '')) return false
      if (paesiSel.length && !paesiSel.includes(e.country || '')) return false
      if (soloNuovi && !e.nuovo) return false
      if (soloMP && !e.mediaPartner) return false
      return true
    })
  }, [eventi, q, cats, cittaSel, paesiSel, soloNuovi, soloMP, lang])
  const fotoRicerca = useMemo(() => [...new Set(filtrati.map(e => e.image).filter((u): u is string => !!u))], [filtrati])

  // Chi cerca un artista vuole sapere tutto: oltre alle date in programma si
  // mostrano le date gia' svolte (archivio) e poi le notizie che ne parlano.
  // L'archivio completo (oltre mille date dal 2008) arriva solo quando si scrive
  // nella ricerca: dentro la pagina la appesantirebbe per tutti.
  const [archivio, setArchivio] = useState<Evento[] | null>(null)
  useEffect(() => {
    if (archivio || q.trim().length < 2) return
    fetch('/eventi-archivio-ricerca.json').then(r => r.json()).then(setArchivio).catch(() => setArchivio([]))
  }, [q, archivio])
  const passati = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s || !archivio) return []
    return archivio
      .filter(e => testoEvento(e, lang).includes(s))
      // stessi filtri della lista in programma
      .filter(e => passaCategoria(e, cats) && (!cittaSel.length || cittaSel.includes(e.city || '')) && (!paesiSel.length || paesiSel.includes(e.country || '')))
      .sort((a, b) => (b.date || '').localeCompare(a.date || '')) // dalla piu' recente
  }, [archivio, q, lang, cats, cittaSel, paesiSel])
  const [passatiTutti, setPassatiTutti] = useState(false)
  useEffect(() => { setPassatiTutti(false) }, [q])
  const [indice, setIndice] = useState<Notizia[] | null>(null)
  useEffect(() => {
    if (indice || q.trim().length < 2) return
    fetch('/search-index.json').then(r => r.json()).then(setIndice).catch(() => setIndice([]))
  }, [q, indice])
  const notizie = useMemo(() => {
    const parole = normTesto(q).split(/[^a-z0-9]+/).filter(w => w.length >= 2)
    if (!indice || !parole.length) return []
    // parole intere: "nek" non deve trovare "Nekropole" o simili
    const re = parole.map(w => new RegExp(`(^|[^a-z0-9])${escRe(w)}([^a-z0-9]|$)`))
    return indice
      .filter(v => v.l === lang && re.every(r => r.test(v.k || normTesto(v.t))))
      .map(v => ({ v, titolo: re.every(r => r.test(normTesto(v.t))) ? 1 : 0 }))
      .sort((a, b) => (b.titolo - a.titolo) || (b.v.d || '').localeCompare(a.v.d || ''))
      .slice(0, 12).map(x => x.v)
  }, [indice, q, lang])

  const giorniEvento = useMemo(() => new Set(filtrati.map(e => e.date).filter(Boolean) as string[]), [filtrati])
  const eventiCal = useMemo(() => giornoSel ? filtrati.filter(e => e.date === giornoSel) : filtrati, [filtrati, giornoSel])
  const mesi = useMemo(() => raggruppaPerMese(filtrati, lang), [filtrati, lang])
  // Se quello che si vede sta tutto in un anno, l'anno va nel titolo: e' quello
  // che fa il calendario di riferimento ("Eventi 2026").
  const titoloElenco = useMemo(() => {
    const anni = new Set(filtrati.map(e => (e.date || '').slice(0, 4)).filter(Boolean))
    return anni.size === 1 ? t.eventiAnno([...anni][0]) : t.inProgramma
  }, [filtrati, t])
  const mesiCal = useMemo(() => raggruppaPerMese(eventiCal, lang), [eventiCal, lang])

  // Stile B «premium» (scelto da Cirano, 20.10.2026): apertura editoriale su fondo carta,
  // barra di ricerca che resta in vista, filtri a pillole, Media Partner «In evidenza»
  // come grandi locandine, elenco per mese con il giorno in grande.
  const chip = (a: boolean) =>
    // attivo: grigio chiaro con bordo spesso grigio scuro, non piu' nero (Cirano, 21.10.2026)
    `inline-flex items-center gap-1.5 h-[34px] sm:h-[30px] rounded-full text-[13px] font-semibold transition-colors whitespace-nowrap ${
      a ? 'px-[13px] border-2 bg-[#e8e6e1] text-ink border-[#55524c] dark:bg-white/15 dark:border-[#b5b0a6]' : 'px-3.5 border bg-card text-ink border-line hover:border-ink'}`
  const B = TB[lang]
  const SEGNALA = `https://www.tuttoitalia.ch${lang === 'it' ? '' : `/${lang}`}/segnala-evento`
  // Numeri dell'apertura: quello che c'e' in programma nel paese scelto (di solito la Svizzera)
  const nelPaese = paesiSel.length ? eventi.filter(e => paesiSel.includes(e.country || '')) : eventi
  const nCitta = new Set(nelPaese.map(e => e.city).filter(Boolean)).size
  const nMP = nelPaese.filter(e => e.mediaPartner).length
  // eventi aggiunti negli ultimi giorni (e.nuovo, scripts/export-eventi.mjs): numero in testata (Cirano, 23.10.2026)
  const nNuoviPaese = nelPaese.filter(e => e.nuovo).length
  // Scorciatoie per citta': le piu' ricche del paese scelto
  const cittaRapide = useMemo(() => {
    const m = new Map<string, number>()
    for (const e of nelPaese) if (e.city) m.set(e.city, (m.get(e.city) || 0) + 1)
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6)
  }, [nelPaese])
  // «In evidenza»: i Media Partner in programma (nel paese scelto), fino a cinque
  // Un artista con piu' date (Brignano: Berna, Zurigo, Zurigo in tre sere) occupa un posto solo: la sua
  // prima data, con il numero delle altre. Stesso titolo o stessa locandina = stesso artista.
  const oggiIso = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' })
  const evidenza = useMemo(() => {
    const chiave = (e: Evento) => e.title.trim().toLowerCase()
    const scelti: { e: Evento; altre: number }[] = []
    for (const e of nelPaese) {
      if (!e.mediaPartner || !e.image || (e.date && e.date < oggiIso)) continue
      const gia = scelti.find(x => chiave(x.e) === chiave(e) || x.e.image === e.image)
      if (gia) gia.altre++
      else scelti.push({ e, altre: 0 })
    }
    return scelti
  }, [nelPaese, oggiIso])
  const mostraEvidenza = !q.trim() && !soloMP && evidenza.length > 0 && (vista === 'lista' || vista === 'griglia') && !cittaSel.length

  return (
    <LinguaCtx.Provider value={lang}>
    <div className="bg-[#f4f2ed] dark:bg-transparent pb-4">
      {/* ===== APERTURA ===== */}
      {/* Apertura compatta (Cirano, 29.10.2026): riga 1 data dell'aggiornamento + «Segnala»,
          riga 2 titolo a sinistra e numeri a destra. Sul telefono (proposta «premium compatta»):
          data breve con il punto rosso, titolo, numeri in un'unica tessera divisa, «Segnala» come barra scura. */}
      <div className="container-tt pt-3">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 mb-1 sm:mb-0.5">
          <p className="flex items-center gap-[7px] font-sans font-bold text-[10.5px] sm:text-[11.5px] tracking-[.1em] sm:tracking-[.12em] uppercase text-[#c8102e] dark:text-primary">
            <span aria-hidden className="sm:hidden w-1.5 h-1.5 rounded-full bg-[#c8102e] shadow-[0_0_0_3px_rgba(200,16,46,.15)]" />
            {aggiornato ? (<>
              <span className="sm:hidden">{B.aggiornatoBreve(aggiornato.data, aggiornato.ora)}</span>
              <span className="hidden sm:inline">{B.aggiornatoAl(aggiornato.data, aggiornato.ora)}</span>
            </>) : B.etichetta}
          </p>
          <a href={SEGNALA}
            className="hidden sm:inline-flex items-center gap-1 text-[#0a7343] dark:text-[#4fd18f] text-[13px] font-semibold hover:underline underline-offset-2">
            {t.segnala}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </a>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
          <div>
            <h1 className="font-sans font-black text-ink text-[28px] sm:text-[34px] xl:text-[38px] leading-[1.02] tracking-[-.04em] sm:tracking-[-.035em] lg:whitespace-nowrap">{(!paesiSel.includes('Svizzera') && h1Mondo) || h1 || t.h1}</h1>
            {/* sottotitolo vuoto = nessun testo sotto il titolo (calendario, Cirano 28.10.2026) */}
            {sottotitolo !== "" && <p className="font-sans text-corpo text-[15px] sm:text-[17px] leading-[1.45] sm:leading-[1.5] mt-2 sm:mt-3 max-w-[680px]">{sottotitolo || t.sottotitolo}</p>}
          </div>
          {/* numeri: su computer tessere bianche separate (design A, Cirano 29.10.2026), sul telefono
              una tessera sola divisa in colonne. Media Partner in oro, i nuovi in verde e cliccabili. */}
          <div className="grid grid-flow-col auto-cols-fr w-full bg-card border border-line rounded-[16px] overflow-hidden shadow-[0_1px_2px_rgba(20,18,15,.04),0_10px_24px_rgba(20,18,15,.07)] sm:flex sm:w-auto sm:gap-2.5 sm:bg-transparent sm:border-0 sm:rounded-none sm:overflow-visible sm:shadow-none">
            {([[nelPaese.length, B.nApp, ''], [nCitta, B.nCitta, ''], ...(nMP > 0 ? [[nMP, 'Media Partner', 'mp']] : [])] as [number, string, string][]).map(([n, l, k]) => (
              <div key={l} className={TESSERA + ' sm:bg-card sm:border-line'}>
                <b className={`block font-sans font-extrabold text-[22px] leading-none tracking-[-.03em] tabular-nums ${k === 'mp' ? 'text-[#a87a12] dark:text-[#e0b54a]' : 'text-ink'}`}>{n}</b>
                <span className={ETICHETTA + ' text-meta'}>{l}</span>
              </div>
            ))}
            {nNuoviPaese > 0 && (
              <button type="button" onClick={() => setSoloNuovi(true)} aria-pressed={soloNuovi}
                className={TESSERA + ' bg-[#e7f3ec] dark:bg-[#0a7343]/25 sm:border-[#bfe0cc] dark:sm:border-[#0a7343] sm:hover:border-[#0a7343] transition-colors'}>
                <b className="block font-sans font-extrabold text-[#0a7343] dark:text-[#4fd18f] text-[22px] leading-none tracking-[-.03em] tabular-nums">+{nNuoviPaese}</b>
                <span className={ETICHETTA + ' text-[#0a7343] dark:text-[#4fd18f]'}>{B.nNuovi}</span>
              </button>
            )}
          </div>
        </div>
        <a href={SEGNALA}
          className="sm:hidden mt-2 flex items-center justify-between gap-2 h-[38px] pl-3.5 pr-1.5 rounded-[12px] bg-[#151412] text-white text-[13px] font-semibold">
          <span className="truncate">{t.segnala}</span>
          <span aria-hidden className="grid place-items-center shrink-0 w-7 h-7 rounded-[9px] bg-white/[.12]">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </span>
        </a>
      </div>

      {/* ===== BARRA DI RICERCA (resta in vista) =====
          Attaccata sotto il menu, senza spazio in cui si vedono passare gli eventi: fascia color
          pagina dietro la barra (Cirano, 03.11.2026) */}
      <div className="sticky top-[var(--hdr-h,72px)] z-30 container-tt mt-1 pt-1.5 pb-2 bg-[#f4f2ed] dark:bg-[rgb(var(--bg))]">
        <div className="bg-card/95 backdrop-blur border border-line rounded-[16px] sm:rounded-[18px] p-1.5 sm:p-[5px] flex items-center gap-1.5 sm:gap-2 shadow-[0_6px_20px_rgba(0,0,0,.05)]">
          <div className="relative flex-1 min-w-0">
            {/* campo bianco con bordo e lente verde, come la ricerca del gestionale (21.10.2026) */}
            <svg className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 text-[#0a7343] dark:text-[rgb(var(--ev-verde))]" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
            <input value={q} onChange={e => scrivi(e.target.value)} data-traccia-ricerca=""
              placeholder={t.cercaPh} aria-label={t.cercaAria}
              style={spazioLink ? { paddingRight: spazioLink } : undefined}
              className="w-full h-[44px] sm:h-[42px] rounded-[12px] sm:rounded-[14px] bg-card border-[1.5px] border-[#d9d5cc] dark:border-line text-ink placeholder:text-meta pl-10 sm:pl-12 pr-2 sm:pr-4 text-[16px] text-ellipsis outline-none transition-colors hover:border-[#bdb8ad] focus:border-[#0a7343] focus:ring-2 focus:ring-[#0a7343]/15" />
            {/* Link breve della ricerca, dentro il campo: solo per lo staff collegato (components/eventi/LinkBreveRicerca.tsx) */}
            <LinkBreveRicerca q={q} lang={lang} risultati={filtrati.length} onSpazio={setSpazioLink}
              foto={fotoRicerca} />
          </div>
          <div className="flex shrink-0 bg-[#f4f2ed] dark:bg-[rgb(var(--bg))] rounded-[12px] p-0.5 sm:p-1">
            <BottoneVista attiva={vista === 'lista'} onClick={() => setVista('lista')} etichetta={t.vElenco}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" /></svg>
              <span className="hidden md:inline">{t.vElenco}</span>
            </BottoneVista>
            <BottoneVista attiva={vista === 'griglia'} onClick={() => setVista('griglia')} etichetta={t.vFoto}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg>
              <span className="hidden md:inline">{t.vFoto}</span>
            </BottoneVista>
            <BottoneVista attiva={vista === 'calendario'} onClick={() => setVista('calendario')} etichetta={t.vCalendario}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
              <span className="hidden md:inline">{t.vCalendario}</span>
            </BottoneVista>
            <BottoneVista attiva={vista === 'mappa'} onClick={() => setVista('mappa')} etichetta={t.vMappa}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" /><line x1="8" y1="2" x2="8" y2="18" /><line x1="16" y1="6" x2="16" y2="22" /></svg>
              <span className="hidden md:inline">{t.vMappa}</span>
            </BottoneVista>
          </div>
        </div>
      </div>

      {/* ===== FILTRI A PILLOLE ===== (a destra, fisso sotto le viste, il bottone Filtri in verde)
          Le pillole non si stringono mai (shrink-0): su telefono la fila scorre, se no il testo usciva dalla cornice. */}
      <div className="container-tt mt-2 flex items-center sm:items-start gap-2 sm:gap-3">
      <div className="flex-1 min-w-0 flex flex-nowrap sm:flex-wrap gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar [&>*]:shrink-0 [mask-image:linear-gradient(to_right,#000_88%,transparent)] sm:[mask-image:none]">
        {/* Filtro fisso «Svizzera» con la bandiera, prima di «Tutti» (Cirano, 28.10.2026): acceso o spento
            con un clic. La bandiera e' un'immagine, non un'emoji: su Windows l'emoji esce come «CH». */}
        {eventi.some(e => e.country === 'Svizzera') && (
          <button className={chip(paesiSel.includes('Svizzera'))} aria-pressed={paesiSel.includes('Svizzera')}
            onClick={() => setPaesiSel(paesiSel.includes('Svizzera') ? paesiSel.filter(x => x !== 'Svizzera') : [...paesiSel, 'Svizzera'])}>
            <Bandiera paese="Svizzera" />{nomePaese('Svizzera', lang)}
          </button>
        )}
        <button className={chip(!attivo)} onClick={azzera}>{t.tutti}</button>
        {unici(cats, c => nomeCategoria(c, lang)).map(([n, vv]) => (
          <button key={'c' + n} className={chip(true)} onClick={() => setCats(cats.filter(x => !vv.includes(x)))}>{n} {'✕'}</button>
        ))}
        {unici(paesiSel.filter(x => x !== 'Svizzera'), c => nomePaese(c, lang)).map(([n, vv]) => (
          <button key={'p' + n} className={chip(true)} onClick={() => setPaesiSel(paesiSel.filter(x => !vv.includes(x)))}>{n} {'✕'}</button>
        ))}
        {nMP > 0 && (
          <button onClick={() => setSoloMP(!soloMP)}
            className={`inline-flex items-center gap-1.5 h-[34px] sm:h-[30px] px-3.5 rounded-full text-[13px] font-semibold border transition-colors whitespace-nowrap ${
              soloMP ? 'bg-[#d9a520] text-[#2b1d00] border-[#d9a520]' : 'bg-[#fff8e1] dark:bg-[#24211a] text-[#7a5600] dark:text-[#e6b422] border-[#e2c46b] hover:border-[#b8860b]'}`}>
            <Stella /> {B.soloMP}{soloMP ? ' ✕' : <span className="font-medium opacity-70">{nMP}</span>}
          </button>
        )}
        {cittaRapide.map(([c, n]) => {
          const on = cittaSel.includes(c)
          return (
            <button key={'r' + c} className={chip(on)} onClick={() => setCittaSel(on ? cittaSel.filter(x => x !== c) : [...cittaSel, c])}>
              {nomeCittaFiltro(c, lang)}{on ? ' ✕' : <span className="font-medium text-meta">{n}</span>}
            </button>
          )
        })}
        {unici(cittaSel.filter(c => !cittaRapide.some(([r]) => r === c)), c => nomeCittaFiltro(c, lang)).map(([n, vv]) => (
          <button key={'t' + n} className={chip(true)} onClick={() => setCittaSel(cittaSel.filter(x => !vv.includes(x)))}>{n} {'✕'}</button>
        ))}
        {nNuovi > 0 && (
          <button className={chip(soloNuovi)} onClick={() => setSoloNuovi(!soloNuovi)}>
            {t.novita}{soloNuovi ? ' ✕' : <span className="font-medium text-meta">{nNuovi}</span>}
          </button>
        )}
      </div>
        {/* Filtri: sempre a destra, verde e pieno, si distingue dalle pillole */}
        <button onClick={() => setFiltriAperti(true)} aria-haspopup="dialog"
          className="shrink-0 inline-flex items-center gap-1.5 sm:gap-2 h-[36px] sm:h-[32px] px-3 sm:px-4 rounded-full text-[14px] font-bold whitespace-nowrap border-2 border-[#0a7343] bg-[#0a7343] text-white shadow-sm hover:bg-[#085c36] hover:border-[#085c36] transition-colors">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z" /></svg>
          {t.filtri}
          {cats.length + paesiSel.length + cittaSel.length > 0 && (
            <span className="ml-0.5 min-w-[22px] h-[22px] px-1.5 rounded-full bg-white text-[#0a7343] text-[12px] font-bold inline-flex items-center justify-center">{cats.length + paesiSel.length + cittaSel.length}</span>
          )}
        </button>
      </div>

      {filtriAperti && (
        <FinestraFiltri lang={lang} categorie={categorie} paesi={paesi} citta={citta} eventi={eventi}
          iniziali={{ q, cats, paesi: paesiSel, citta: cittaSel }}
          chiudi={() => setFiltriAperti(false)}
          applica={f => { setQ(f.q); setCats(f.cats); setPaesiSel(f.paesi); setCittaSel(f.citta); setFiltriAperti(false) }} />
      )}

      {/* ===== IN EVIDENZA: i Media Partner come grandi locandine ===== */}
      {mostraEvidenza && (
        <section className="container-tt mt-4 sm:mt-[18px]">
          <div className="flex items-baseline justify-between gap-4 mb-2.5">
            <h2 className="font-sans font-extrabold text-ink text-[24px] sm:text-[26px] tracking-[-.02em]">{B.evidenza}</h2>
            <button onClick={() => setSoloMP(true)} className="font-sans font-semibold text-[13.5px] text-right leading-tight text-[#0a7343] dark:text-[rgb(var(--ev-verde))] hover:underline">{B.tuttiMP} ›</button>
          </div>
          <EvidenzaRotante key={evidenza.map(x => x.e.id).join(',')} pool={evidenza} />
        </section>
      )}

      {/* ===== RISULTATI ===== */}
      <div className="container-tt pt-8">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-sans font-extrabold text-ink text-[22px] tracking-[-.02em] leading-tight">
            {titoloElenco}
            <span className="block text-meta font-medium text-[15px] tracking-normal mt-0.5">{t.appuntamenti(filtrati.length)}</span>
          </h2>
          {attivo && (
            <button onClick={azzera} className="flex-none font-sans font-semibold text-[13.5px] text-[#0a7343] dark:text-[rgb(var(--ev-verde))] hover:underline">
              {t.togliFiltri}
            </button>
          )}
        </div>

        {vista === 'mappa' ? (
          <EventiMappa eventi={filtrati} tutti={eventi} lang={lang} />
        ) : vista === 'calendario' ? (
          <div className="grid lg:grid-cols-[300px_1fr] gap-6 mt-5">
            <div className="lg:sticky lg:top-[calc(var(--hdr-h,72px)+90px)] self-start">
              <CalendarWidget mese={calMese} setMese={setCalMese} giorniEvento={giorniEvento} giornoSel={giornoSel} setGiornoSel={setGiornoSel} oggi={oggi} lang={lang} />
            </div>
            <div>
              {giornoSel && (
                <div className="flex items-center gap-3 mb-4 text-[14px]">
                  <span className="font-semibold text-ink">{t.eventiDel(dataRigaEv(giornoSel, lang))}</span>
                  <button onClick={() => setGiornoSel(null)} className="text-[#0a7343] underline">{t.mostraTutti}</button>
                </div>
              )}
              {eventiCal.length === 0
                ? <p className="font-sans text-corpo py-10 text-center">{t.nessunoData}</p>
                : mesiCal.map(m => (
                  <section key={m.k} className="mb-6">
                    {!giornoSel && <TitoloMese label={m.label} n={m.ev.length} />}
                    <div className="space-y-2.5">{m.ev.map(e => <CardRiga key={e.id} e={e} />)}</div>
                  </section>
                ))}
            </div>
          </div>
        ) : filtrati.length === 0 ? (
          <p className={`font-sans text-corpo text-center ${q.trim() ? 'py-8' : 'py-14'}`}>{q.trim() ? t.nessunoRicerca : t.nessunoFiltri}</p>
        ) : mesi.map(m => (
          <section key={m.k} className="mt-8">
            <TitoloMese label={m.label} n={m.ev.length} />
            <div className="space-y-2.5">
              {m.ev.map(e => vista === 'lista'
                ? <CardRiga key={e.id} e={e} />
                : <CardFoto key={e.id} e={e} />)}
            </div>
          </section>
        ))}

        {q.trim() && passati.length > 0 && (
          // Archivio staccato dalle date in programma: piu' spazio e filo nero sopra (21.10.2026)
          <section className="mt-20 border-t-2 border-ink pt-5">
            <h2 className="font-sans font-extrabold text-ink text-[24px] sm:text-[28px] tracking-[-.025em] mb-4">
              <span className="text-[#c8102e] dark:text-primary">{ARCHIVIO[lang]}</span> · {t.giaSvolte} <span className="text-meta font-medium text-[16px] tracking-normal">({passati.length})</span>
            </h2>
            <div className="space-y-3">{(passatiTutti ? passati : passati.slice(0, 20)).map(e => <CardRiga key={e.id} e={e} conAnno />)}</div>
            {!passatiTutti && passati.length > 20 && (
              <button onClick={() => setPassatiTutti(true)}
                className="mt-4 font-sans text-[14px] font-semibold text-[#0a7343] border border-[#0a7343] rounded-lg px-4 py-2 hover:bg-[#0a7343] hover:text-white transition-colors">
                {t.mostraTutteDate(passati.length)}
              </button>
            )}
          </section>
        )}

        {q.trim() && notizie.length > 0 && (
          <section className="mt-12">
            <h2 className="font-cooper font-bold text-ink text-[22px] mb-4">
              {t.notizie} <span className="text-adlabel font-sans font-normal text-[16px]">({notizie.length})</span>
            </h2>
            {/* le notizie stanno su www: sul sottosito eventi un <Link> resterebbe sul sottodominio (404), serve un'ancora vera */}
            <div className="space-y-4">
              {notizie.map(v => (
                <a key={v.s} href={`https://www.tuttoitalia.ch/news/${v.s}`} className="flex items-start gap-4 border-b border-line pb-4 group">
                  {v.i && (
                    <span className="w-[104px] h-[78px] flex-none block rounded-lg overflow-hidden bg-line">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={v.i} alt="" loading="lazy" className="w-full h-full object-cover" />
                    </span>
                  )}
                  <span className="min-w-0">
                    <span className="block font-sans text-[12px] uppercase tracking-wide text-corpo/70">
                      {[v.c, v.d ? new Date(v.d).toLocaleDateString(LOCALE[lang], { day: 'numeric', month: 'long', year: 'numeric' }) : ''].filter(Boolean).join(' · ')}
                    </span>
                    <span className="font-cooper font-semibold text-[17px] leading-[22px] text-ink group-hover:text-[#0a7343] transition-colors">{v.t}</span>
                  </span>
                </a>
              ))}
            </div>
          </section>
        )}
      </div>
      {/* avvisi per artista: email alla prossima data (membri) */}
      <AvvisoArtista modo="box" lang={lang} />
    </div>
    </LinguaCtx.Provider>
  )
}

// Nomi di citta', paese e categoria nella lingua della pagina, per la ricerca libera.
const nomiTradotti = (e: Evento, lang: Lang) =>
  lang === 'it' ? '' : `${nomeCitta(e.city, lang)} ${nomePaese(e.country, lang)} ${nomeCategoria(e.category, lang)}`

// filtro di categoria: la sua, quelle in piu' scelte nella scheda evento, o sempre se «Sempre visibile» (28.10.2026)
const passaCategoria = (e: Evento, cats: string[]) =>
  !cats.length || !!e.sempreVisibile || cats.includes(e.category || '') || !!e.categorieExtra?.some(c => cats.includes(c))

type SceltaFiltri = { q: string; cats: string[]; paesi: string[]; citta: string[] }

// testo in cui cerca la casella di ricerca (pagina e finestra Filtri)
const testoEvento = (e: Evento, lang: Lang) =>
  `${e.title} ${nomiCitta(e.city)} ${e.venue || ''} ${e.category || ''} ${e.country || ''} ${nomiTradotti(e, lang)}`.toLowerCase()

// Finestra "Filtra eventi" (come su concorsi.tuttoitalia.ch): categoria, paese e citta',
// ognuno a scelta multipla, in ordine alfabetico. Le scelte valgono solo con "Applica".
// Le citta' elencate sono quelle dei paesi scelti, cosi' con la Svizzera non compaiono Berlino o Toronto.
function FinestraFiltri({ lang, categorie, paesi, citta, eventi, iniziali, chiudi, applica }: {
  lang: Lang
  categorie: [string, number][]
  paesi: [string, number][]
  citta: [string, number][]
  eventi: Evento[]
  iniziali: SceltaFiltri
  chiudi: () => void
  applica: (f: SceltaFiltri) => void
}) {
  const t = TE[lang]
  const [f, setF] = useState<SceltaFiltri>(iniziali)
  useEffect(() => {
    const prima = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prima }
  }, [])

  // Un bottone per nome mostrato: "Lausanne" e "Losanna" nei dati sono la stessa citta'
  // e devono essere una voce sola (sceglierla prende tutte le grafie).
  const perNome = (voci: [string, number][], nome: (v: string) => string) => {
    const m = new Map<string, string[]>()
    for (const [v] of voci) { const k = nome(v); if (!m.has(k)) m.set(k, []); m.get(k)!.push(v) }
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0], LOCALE[lang]))
  }
  // con una parola scritta, categorie, paesi e citta' sono solo quelli degli eventi che la contengono
  const conTesto = useMemo(() => {
    const s = f.q.trim().toLowerCase()
    return s ? eventi.filter(e => testoEvento(e, lang).includes(s)) : eventi
  }, [eventi, f.q, lang])
  const presenti = (voci: [string, number][], campo: (e: Evento) => string | null | undefined) => {
    if (!f.q.trim()) return voci
    const conta = new Map<string, number>()
    for (const e of conTesto) { const v = campo(e) || ''; conta.set(v, (conta.get(v) || 0) + 1) }
    return voci.filter(([v]) => conta.has(v)).map(([v]) => [v, conta.get(v)!] as [string, number])
  }
  const categorieVisibili = presenti(categorie, e => e.category)
  const paesiVisibili = presenti(paesi, e => e.country)
  const cittaVisibili = useMemo(() => {
    const base = presenti(citta, e => e.city)
    if (!f.paesi.length) return base
    const ok = new Set(conTesto.filter(e => f.paesi.includes(e.country || '')).map(e => e.city))
    return base.filter(([c]) => ok.has(c))
  }, [citta, conTesto, f.paesi, f.q]) // eslint-disable-line react-hooks/exhaustive-deps
  const scambia = (l: string[], valori: string[], acceso: boolean) =>
    acceso ? l.filter(x => !valori.includes(x)) : [...new Set([...l, ...valori])]
  const pill = (a: boolean) =>
    // attivo come le pillole della pagina: grigio chiaro con bordo spesso grigio scuro (21.10.2026)
    `py-2 rounded-lg text-[14px] transition-colors ${a ? 'px-[15px] border-2 bg-[#e8e6e1] text-ink font-semibold border-[#55524c] dark:bg-white/15 dark:border-[#b5b0a6]' : 'px-4 border bg-card text-ink border-line hover:border-ink'}`

  const sezione = (titolo: string, tutte: string, voci: [string, number][], nome: (v: string) => string, chiave: 'cats' | 'paesi' | 'citta') => (
    <section className="mt-7">
      <h3 className="font-cooper font-bold text-ink text-[19px] mb-3">{titolo}</h3>
      <div className="flex flex-wrap gap-2">
        <button className={pill(!f[chiave].length)} onClick={() => setF({ ...f, [chiave]: [] })}>{tutte}</button>
        {perNome(voci, nome).map(([etichetta, valori]) => { const acceso = valori.every(v => f[chiave].includes(v)); return (
          <button key={etichetta} className={pill(acceso)} aria-pressed={acceso}
            onClick={() => {
              const nuovo = { ...f, [chiave]: scambia(f[chiave], valori, acceso) }
              // cambiando i paesi, via le citta' che non ci stanno piu'
              if (chiave === 'paesi' && nuovo.paesi.length) {
                const ok = new Set(eventi.filter(e => nuovo.paesi.includes(e.country || '')).map(e => e.city))
                nuovo.citta = nuovo.citta.filter(c => ok.has(c))
              }
              setF(nuovo)
            }}>{etichetta}</button>
        ) })}
      </div>
    </section>
  )

  return (
    <div className="fixed inset-0 z-[90] bg-black/60 flex items-end sm:items-center justify-center sm:p-6">
      <div role="dialog" aria-modal="true" aria-label={t.filtraTitolo} onClick={e => e.stopPropagation()}
        className="bg-card text-ink w-full sm:max-w-[680px] max-h-[92vh] sm:max-h-[88vh] rounded-t-2xl sm:rounded-2xl shadow-xl flex flex-col">
        <div className="overflow-y-auto px-6 pt-6 pb-4 relative">
          <button onClick={chiudi} aria-label={t.chiudi} className="absolute right-4 top-4 p-2 text-adlabel hover:text-ink">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18M6 6l12 12" /></svg>
          </button>
          <h2 className="font-cooper font-bold text-[24px] text-center">{t.filtraTitolo}</h2>
          <p className="text-corpo text-[15px] text-center mt-1">{t.filtraSub}</p>
          {/* la parola della ricerca, modificabile: i filtri si sommano a lei (28.10.2026) */}
          <label className="relative block mt-5">
            <span className="sr-only">{t.cercaAria}</span>
            <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#0a7343] dark:text-[rgb(var(--ev-verde))]" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
            <input value={f.q} onChange={e => setF({ ...f, q: e.target.value })} data-traccia-ricerca="" placeholder={t.cercaPh} enterKeyHint="search"
              onKeyDown={e => { if (e.key === 'Enter') applica(f) }}
              className="w-full h-[46px] rounded-[12px] bg-card border-[1.5px] border-[#d9d5cc] dark:border-line text-ink placeholder:text-meta pl-11 pr-10 text-[16px] outline-none focus:border-[#0a7343] focus:ring-2 focus:ring-[#0a7343]/15" />
            {f.q && <button type="button" onClick={() => setF({ ...f, q: '' })} aria-label={t.chiudi} className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 grid place-items-center text-meta hover:text-ink">×</button>}
          </label>
          {sezione(t.categoria, t.tutteCat, categorieVisibili, c => nomeCategoria(c, lang), 'cats')}
          {sezione(t.paese, t.tuttiPaesi, paesiVisibili, c => nomePaese(c, lang), 'paesi')}
          {sezione(t.citta, t.tutteCitta, cittaVisibili, c => nomeCittaFiltro(c, lang), 'citta')}
        </div>
        <div className="grid grid-cols-2 gap-3 px-6 py-4 border-t border-line">
          <button onClick={() => setF({ ...f, cats: [], paesi: [], citta: [] })}
            className="py-3 rounded-lg border border-line text-ink font-semibold hover:border-ink">{t.resetFiltri}</button>
          <button onClick={() => applica(f)}
            className="py-3 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700">{t.applica}</button>
        </div>
      </div>
    </div>
  )
}

function BottoneVista({ attiva, onClick, etichetta, children }: {
  attiva: boolean; onClick: () => void; etichetta: string; children: React.ReactNode
}) {
  // Segmento della barra: acceso = bianco in rilievo (come il menu delle rubriche)
  return (
    <button onClick={onClick} aria-label={etichetta} title={etichetta} aria-pressed={attiva}
      className={`inline-flex items-center justify-center gap-1.5 h-[38px] sm:h-[32px] w-[36px] sm:w-auto sm:px-3 rounded-[9px] font-sans font-semibold text-[13px] transition-colors ${
        attiva ? 'bg-card text-ink shadow-[0_1px_3px_rgba(0,0,0,.12)]' : 'text-corpo hover:text-ink'}`}>
      {children}
    </button>
  )
}

export function CalendarWidget({ mese, setMese, giorniEvento, giornoSel, setGiornoSel, oggi, lang, onPassa }: {
  mese: string; setMese: (m: string) => void; giorniEvento: Set<string>; giornoSel: string | null; setGiornoSel: (d: string | null) => void; oggi: string | null; lang: Lang
  onPassa?: (d: string, el: HTMLElement) => void   // mouse sopra un giorno con eventi (rubrica Eventi, Cirano 22.11.2026)
}) {
  const t = TE[lang]
  const [y, m] = mese.split('-').map(Number)
  const first = new Date(y, m - 1, 1)
  const startCol = (first.getDay() + 6) % 7
  const giorni = new Date(y, m, 0).getDate()
  const celle: (number | null)[] = [...Array(startCol).fill(null), ...Array.from({ length: giorni }, (_, i) => i + 1)]
  while (celle.length % 7 !== 0) celle.push(null)
  const label = meseAnnoEv(mese, lang)
  const shift = (d: number) => { let ny = y, nm = m + d; if (nm < 1) { nm = 12; ny-- } if (nm > 12) { nm = 1; ny++ } setMese(`${ny}-${pad2(nm)}`) }
  const nav = (dir: number, lbl: string) => (
    <button onClick={() => shift(dir)} aria-label={lbl} className="p-1.5 rounded-full text-adlabel hover:text-ink hover:bg-line/60">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">{dir < 0 ? <path d="M15 18l-6-6 6-6" /> : <path d="M9 18l6-6-6-6" />}</svg>
    </button>
  )
  return (
    <div className="border border-line rounded-2xl p-4 bg-card shadow-sm">
      <div className="flex items-center justify-between mb-3">
        {nav(-1, t.mesePrec)}
        <div className="font-cooper font-semibold text-ink text-[15px]">{label}</div>
        {nav(1, t.meseSucc)}
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {t.giorniSett.map(d => <div key={d} className="text-[11px] text-adlabel font-semibold py-1">{d}</div>)}
        {celle.map((d, i) => {
          if (d === null) return <div key={i} />
          const iso = `${y}-${pad2(m)}-${pad2(d)}`
          const ev = giorniEvento.has(iso), today = iso === oggi, sel = iso === giornoSel
          return (
            <button key={i} disabled={!ev && !today} onClick={() => ev && setGiornoSel(sel ? null : iso)} onMouseEnter={e => ev && onPassa?.(iso, e.currentTarget)} onFocus={e => ev && onPassa?.(iso, e.currentTarget)}
              className={`aspect-square rounded-full text-[13px] flex items-center justify-center relative
                ${sel ? 'bg-[#0e8a55] text-white font-semibold' : today ? 'bg-[#0a7343] text-white' : ev ? 'text-ink font-semibold hover:bg-[#e6f5ee] cursor-pointer' : 'text-[#c9c9c9] cursor-default'}`}>
              {d}
              {ev && !sel && !today && <span className="absolute bottom-[3px] w-1 h-1 rounded-full bg-[#0e8a55]" />}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function Bandiera({ paese }: { paese: string | null }) {
  const src = bandieraSrc(paese)
  if (!src) return null
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" width={18} height={13} className="w-[18px] h-[13px] rounded-[2px] object-cover flex-none" />
}

// ---------------------------------------------------------------------------
// Preferiti: il sito e' statico e senza login, quindi il cuore vive nel
// browser di chi guarda (localStorage). Sul calendario di riferimento c'e' un
// account dietro; qui la promessa e' piu' piccola e onesta ("me lo ricordo su
// questo dispositivo"), ma il gesto e' lo stesso.
// ---------------------------------------------------------------------------
const CHIAVE_PREFERITI = 'tuttoitalia-eventi-preferiti'

function leggiPreferiti(): Set<string> {
  if (typeof window === 'undefined') return new Set()
  try { return new Set(JSON.parse(localStorage.getItem(CHIAVE_PREFERITI) || '[]')) } catch { return new Set() }
}
function scriviPreferito(slug: string, salvato: boolean) {
  const s = leggiPreferiti()
  if (salvato) s.add(slug); else s.delete(slug)
  try { localStorage.setItem(CHIAVE_PREFERITI, JSON.stringify([...s])) } catch { /* modalita' privata */ }
}

function Cuore({ e, sopraLaFoto }: { e: Evento; sopraLaFoto?: boolean }) {
  const t = TE[useContext(LinguaCtx)]
  const [salvato, setSalvato] = useState(false)
  // Si legge dopo il montaggio: al server il preferito non e' noto e un valore
  // diverso fra HTML e browser fa saltare l'idratazione.
  useEffect(() => { setSalvato(leggiPreferiti().has(e.slug)) }, [e.slug])

  const cambia = () => { const v = !salvato; setSalvato(v); scriviPreferito(e.slug, v) }
  const base = 'flex-none inline-flex items-center justify-center rounded-full border transition-colors'
  const posizione = sopraLaFoto ? 'absolute top-2.5 right-2.5 z-10 w-9 h-9 bg-white/95 border-white shadow-sm' : 'w-9 h-9 border-line bg-card hover:border-gray-300'

  return (
    <button type="button" onClick={cambia} aria-pressed={salvato}
      aria-label={salvato ? t.togliPreferiti : t.salvaPreferiti}
      title={salvato ? t.salvatoQui : t.salvaPreferiti}
      className={`${base} ${posizione}`}>
      <svg width="17" height="17" viewBox="0 0 24 24"
        fill={salvato ? '#dc2626' : 'none'} stroke={salvato ? '#dc2626' : '#9ca3af'} strokeWidth="2">
        <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1L12 21l7.7-7.6 1.1-1a5.5 5.5 0 0 0 0-7.8z" />
      </svg>
    </button>
  )
}

function BadgeMediaPartner({ compatto }: { compatto?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1.5 font-bold uppercase tracking-wide text-[#8a6400] bg-[#f7e3a1] rounded-full ${compatto ? 'text-[10px] px-2 py-0.5' : 'text-[11px] px-3 py-1'}`}>
      <Stella /> Official Media Partner <Stella />
    </span>
  )
}
function Stella() {
  return (
    <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.3 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z" />
    </svg>
  )
}

function BadgePoster({ e }: { e: Evento }) {
  const lingua = useContext(LinguaCtx)
  const t = TE[lingua]
  return (
    <>
      {e.nuovo && (
        <span className="absolute top-2.5 left-2.5 z-10 inline-flex items-center px-3 py-1.5 rounded-md text-xs font-bold uppercase tracking-[.06em] bg-[#0a7343] text-white shadow-[0_4px_14px_rgba(10,115,67,.45)]">
          {TB[lingua].targhetta}
        </span>
      )}
      {e.soldOut
        ? <span className="absolute bottom-2.5 left-2.5 z-10 text-[10px] font-bold uppercase tracking-wide bg-night text-white px-2 py-0.5 rounded-full">Sold out</span>
        : e.lastTickets ? <span className="absolute bottom-2.5 left-2.5 z-10 text-[10px] font-bold uppercase tracking-wide bg-[#b8860b] text-white px-2 py-0.5 rounded-full">{t.ultimiBiglietti}</span> : null}
    </>
  )
}

// `ratio` = larghezza/altezza dello spazio: il ritaglio tiene il volto al centro.
function Poster({ e, className, ratio, lato = 104 }: { e: Evento; className: string; ratio: number; lato?: number }) {
  return e.image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img {...(ratio === 1 ? imgProps(e.image, `${lato}px`, [160, 240, 320, 480]) : imgProps(e.image, '(min-width: 640px) 370px, 100vw', [480, 640, 960]))} alt={e.title} loading="lazy" style={stileFotoCentrata(e.focus, ratio)} className={`${className} object-cover group-hover:scale-105 transition-transform duration-300`} />
  ) : (
    <div className={`${className} bg-night flex items-center justify-center px-2`}><span className="font-cooper text-white/85 text-[13px] text-center leading-tight">{e.title}</span></div>
  )
}

// Prossimi eventi in prima pagina (Cirano, 25.10.2026): le stesse righe del calendario, le prime
// `quanti` non ancora passate (la pagina e' statica: il filtro sulla data gira nel browser), poi il
// link a tutto il calendario. components/HomeLocale.tsx
const PROSSIMI_TESTI: Record<Lang, { titolo: string; tutti: string }> = {
  it: { titolo: 'Prossimi eventi', tutti: 'Scopri tutti i prossimi eventi' },
  de: { titolo: 'Nächste Events', tutti: 'Alle nächsten Events entdecken' },
  fr: { titolo: 'Prochains événements', tutti: 'Découvrir tous les prochains événements' },
  en: { titolo: 'Upcoming events', tutti: 'Discover all upcoming events' },
}
export function ProssimiEventi({ eventi, lang, href, quanti = 2 }: { eventi: Evento[]; lang: Lang; href: string; quanti?: number }) {
  // Ora di Zurigo «AAAA-MM-GG HH:MM», riletta ogni minuto: l'evento sparisce all'orario d'inizio dello
  // spettacolo e sale il successivo (Cirano, 06.11.2026). Senza orario resta fino a fine giornata.
  const [adesso, setAdesso] = useState('')
  useEffect(() => {
    const leggi = () => setAdesso(new Date().toLocaleString('sv-SE', { timeZone: 'Europe/Zurich' }).slice(0, 16))
    leggi()
    const t = setInterval(leggi, 60_000)
    return () => clearInterval(t)
  }, [])
  const lista = eventi.filter(e => !adesso || (e.date ? `${e.date} ${e.time || '23:59'}` : '') > adesso).slice(0, quanti)
  if (!lista.length) return null
  const t = PROSSIMI_TESTI[lang]
  return (
    <LinguaCtx.Provider value={lang}>
      <section aria-label={t.titolo} className="space-y-3">
        <h2 className="font-sans font-extrabold text-[19px] tracking-[-.01em] text-ink">{t.titolo}</h2>
        {lista.map(e => <CardRiga key={e.id} e={e} />)}
        <Link href={href} className="inline-flex items-center gap-1.5 pt-1 font-sans font-bold text-[15px] text-[#0a7343] dark:text-[rgb(var(--ev-verde))] hover:underline underline-offset-4">
          {t.tutti}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </Link>
      </section>
    </LinguaCtx.Provider>
  )
}

// --- Vista ELENCO (stile B, 20.10.2026) -------------------------------------
// Giorno in grande a sinistra (mese in rosso, giorno della settimana e ora sotto),
// locandina verticale, rubrica in rosso, titolo marcato, luogo con bandiera,
// etichette (Ultimi biglietti, Nuovo, Sold out) e a destra cuore + Biglietti.
// I Media Partner hanno il bordo dorato e il bottone dorato.
function CardRiga({ e, conAnno = false }: { e: Evento; conAnno?: boolean }) {
  const lang = useContext(LinguaCtx)
  const t = TE[lang]
  const href = eventoPathL(e.slug, lang)
  const gold = e.mediaPartner
  const d = e.date ? new Date(e.date + 'T12:00:00Z') : null
  const fmt = (o: Intl.DateTimeFormatOptions) => d ? d.toLocaleDateString(LOCALE[lang], { timeZone: 'UTC', ...o }) : ''
  const mese = fmt({ month: 'short' }).replace('.', '')
  const sett = fmt({ weekday: 'short' }).replace('.', '')
  return (
    // Media Partner: locandina piu' grande, +10% su telefono (74 -> 81) e +25% su desktop (96 -> 120), 21.10.2026
    <article data-evento-id={e.id} className={`group/riga relative grid ${gold ? 'grid-cols-[58px_81px_minmax(0,1fr)] sm:grid-cols-[78px_132px_minmax(0,1fr)_auto]' : 'grid-cols-[58px_74px_minmax(0,1fr)] sm:grid-cols-[78px_96px_minmax(0,1fr)_auto]'} gap-3 sm:gap-5 items-center rounded-[18px] border p-3 sm:p-3.5 sm:pr-5 transition-colors ${
      // Media Partner: locandina +10% su desktop e fondo giallo ben visibile (21.10.2026)
      gold ? 'border-[#e2c46b] bg-gradient-to-r from-[#fcecb8] via-[#fff5d6] to-[#fffbef] hover:border-[#b8860b] dark:border-[#a37f12] dark:from-[#3a3220] dark:via-[#2a2519] dark:to-[#24211a]' : 'border-line bg-card hover:border-ink'}`}>
      <div className="text-center border-r border-line pr-2 sm:pr-3">
        <b className="block font-sans font-extrabold text-ink text-[30px] sm:text-[38px] leading-none tracking-[-.04em]">{d ? d.getUTCDate() : ''}</b>
        <span className="block font-sans font-bold text-[10.5px] sm:text-[11px] tracking-[.12em] uppercase text-[#c8102e] dark:text-primary mt-1">{mese}{conAnno && e.date ? <span className="block tracking-[.08em]">{e.date.slice(0, 4)}</span> : null}</span>
        <small className="block font-sans text-[11.5px] text-meta mt-0.5">{sett}{e.time ? ` · ${e.time.slice(0, 5)}` : ''}</small>
      </div>
      <Link href={href} className="group relative block rounded-[12px] overflow-hidden bg-line aspect-[4/5]">
        <Poster e={e} className="w-full h-full" ratio={0.8} lato={gold ? 132 : 96} />
      </Link>
      <div className="min-w-0">
        {gold
          ? <p className="font-sans font-bold text-[11px] tracking-[.1em] uppercase text-[#8a6400] dark:text-[#e6b422] inline-flex items-center gap-1"><Stella /> Official Media Partner</p>
          : e.category && <p className="font-sans font-bold text-[11px] tracking-[.1em] uppercase text-[#c8102e] dark:text-primary">{nomeCategoria(e.category, lang)}</p>}
        <h3 className="font-sans font-extrabold text-ink text-[17px] sm:text-[21px] leading-[1.15] tracking-[-.02em] mt-1">
          <Link href={href} className="hover:text-[#0a7343] transition-colors">{e.title}</Link>
        </h3>
        <p className="font-sans text-corpo text-[13.5px] sm:text-[14px] mt-1.5 flex items-center gap-1.5 flex-wrap">
          <Bandiera paese={e.country} />
          <span>{[e.venue, luogoEv(e.city, e.country, lang)].filter(Boolean).join(' · ')}</span>
        </p>
        {(e.soldOut || e.lastTickets || e.nuovo) && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {e.soldOut && <span className="font-sans font-bold text-[10.5px] tracking-[.08em] uppercase px-2 py-1 rounded-md bg-night text-white">Sold out</span>}
            {!e.soldOut && e.lastTickets && <span className="font-sans font-bold text-[10.5px] tracking-[.08em] uppercase px-2 py-1 rounded-md bg-[#fdecef] text-[#c8102e]">{t.ultimiBiglietti}</span>}
            {e.nuovo && <span className="font-sans font-bold text-[10.5px] tracking-[.08em] uppercase px-2 py-1 rounded-md bg-[#0a7343] text-white">{TB[lang].targhetta}</span>}
          </div>
        )}
        <div className="flex sm:hidden items-center gap-2 mt-2.5"><Cuore e={e} /><BottoneDettagli e={e} href={href} /><BottoneBiglietti e={e} href={href} /></div>
      </div>
      <div className="hidden sm:flex items-center gap-2"><Cuore e={e} /><div className="flex flex-col items-stretch gap-2"><BottoneDettagli e={e} href={href} /><BottoneBiglietti e={e} href={href} /></div></div>
    </article>
  )
}

// --- Vista FOTO GRANDI: locandina piena, descrizione, invito a leggere ------
function CardFoto({ e }: { e: Evento }) {
  const lang = useContext(LinguaCtx)
  const t = TE[lang]
  const href = eventoPathL(e.slug, lang)
  const gold = e.mediaPartner
  return (
    <article data-evento-id={e.id} className={`rounded-[18px] border p-3 sm:p-4 transition-colors ${gold ? 'border-[#e2c46b] bg-gradient-to-r from-[#fffaf0] to-card to-50% hover:border-[#b8860b] dark:border-[#a37f12] dark:from-[#24211a]' : 'border-line bg-card hover:border-ink'}`}>
      <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
        <Link href={href} className="group relative block w-full sm:w-[370px] h-[200px] sm:h-[220px] flex-none rounded-[14px] overflow-hidden bg-line">
          <Poster e={e} className="w-full h-full" ratio={1.7} />
          <BadgePoster e={e} />
          <Cuore e={e} sopraLaFoto />
        </Link>
        <div className="min-w-0 flex-1">
          {gold
            ? <p className="font-sans font-bold text-[11px] tracking-[.1em] uppercase text-[#8a6400] dark:text-[#e6b422] inline-flex items-center gap-1"><Stella /> Official Media Partner</p>
            : e.category && <p className="font-sans font-bold text-[11px] tracking-[.1em] uppercase text-[#c8102e] dark:text-primary">{nomeCategoria(e.category, lang)}</p>}
          <h3 className="font-sans font-extrabold text-ink text-[23px] sm:text-[27px] leading-[1.12] tracking-[-.02em] mt-1">
            <Link href={href} className="hover:text-[#0a7343] transition-colors">{e.title}</Link>
          </h3>
          <p className="font-sans font-semibold text-corpo text-[15px] mt-1.5">{dataConGiornoEv(e.date, lang)}{oraEv(e.time, lang)}</p>
          <p className="font-sans text-corpo text-[14px] mt-1 flex items-center gap-1.5">
            <Bandiera paese={e.country} />
            <span>{[e.venue, nomeCitta(e.city, lang), nomePaese(e.country, lang)].filter(Boolean).join(', ')}</span>
          </p>
          {e.description && <p className="font-sans text-corpo text-[14px] leading-[22px] mt-2.5">{plain(e.description, 165)}</p>}
          <div className="flex flex-wrap items-center gap-3 mt-4">
            <BottoneBiglietti e={e} href={href} />
            <Link href={href} className="font-sans font-semibold text-[14px] text-[#0a7343] dark:text-[rgb(var(--ev-verde))] underline underline-offset-2 hover:no-underline">{t.scopri} ›</Link>
          </div>
        </div>
      </div>
    </article>
  )
}

const ARCHIVIO: Record<Lang, string> = { it: 'Archivio', de: 'Archiv', fr: 'Archives', en: 'Archive' }

// --- Testi della versione B, nelle quattro lingue ---------------------------
const TB: Record<Lang, { nNuovi: string; targhetta: string; etichetta: string; aggiornatoAl: (d: string, o: string) => string; aggiornatoBreve: (d: string, o: string) => string; nApp: string; nCitta: string; soloMP: string; evidenza: string; tuttiMP: string; biglietti: string; scheda: string; dettagli: string; altreDate: (n: number) => string; app: (n: number) => string }> = {
  it: { nNuovi: 'nuovi', targhetta: 'Nuovo evento', etichetta: 'Calendario · aggiornato ogni giorno', aggiornatoAl: (d, o) => `Calendario aggiornato al ${d}, ore ${o}`, aggiornatoBreve: (d, o) => `Aggiornato al ${d}, ore ${o}`, nApp: 'appuntamenti', nCitta: 'città', soloMP: 'Solo Media Partner', evidenza: 'In evidenza', tuttiMP: 'Scopri gli eventi in evidenza', biglietti: 'Biglietti', scheda: 'Scheda', dettagli: 'Dettagli', altreDate: n => `+ ${n} ${n === 1 ? 'altra data' : 'altre date'}`, app: n => `${n} ${n === 1 ? 'appuntamento' : 'appuntamenti'}` },
  de: { nNuovi: 'neu', targhetta: 'Neuer Event', etichetta: 'Kalender · täglich aktualisiert', aggiornatoAl: (d, o) => `Kalender aktualisiert am ${d}, ${o} Uhr`, aggiornatoBreve: (d, o) => `Aktualisiert am ${d}, ${o} Uhr`, nApp: 'Termine', nCitta: 'Städte', soloMP: 'Nur Media Partner', evidenza: 'Im Fokus', tuttiMP: 'Alle Highlights entdecken', biglietti: 'Tickets', scheda: 'Details', dettagli: 'Details', altreDate: n => `+ ${n} ${n === 1 ? 'weiterer Termin' : 'weitere Termine'}`, app: n => `${n} ${n === 1 ? 'Termin' : 'Termine'}` },
  fr: { nNuovi: 'nouveaux', targhetta: 'Nouvel événement', etichetta: 'Agenda · mis à jour chaque jour', aggiornatoAl: (d, o) => `Agenda mis à jour le ${d} à ${o.replace(':', 'h')}`, aggiornatoBreve: (d, o) => `Mis à jour le ${d} à ${o.replace(':', 'h')}`, nApp: 'rendez-vous', nCitta: 'villes', soloMP: 'Seulement Media Partner', evidenza: 'À la une', tuttiMP: 'Découvrir les événements à la une', biglietti: 'Billets', scheda: 'Fiche', dettagli: 'Détails', altreDate: n => `+ ${n} ${n === 1 ? 'autre date' : 'autres dates'}`, app: n => `${n} rendez-vous` },
  en: { nNuovi: 'new', targhetta: 'New event', etichetta: 'Calendar · updated every day', aggiornatoAl: (d, o) => `Calendar updated on ${d}, ${o}`, aggiornatoBreve: (d, o) => `Updated on ${d}, ${o}`, nApp: 'events', nCitta: 'cities', soloMP: 'Media Partners only', evidenza: 'Featured', tuttiMP: 'Discover all featured events', biglietti: 'Tickets', scheda: 'Details', dettagli: 'Details', altreDate: n => `+ ${n} more ${n === 1 ? 'date' : 'dates'}`, app: n => `${n} ${n === 1 ? 'event' : 'events'}` },
}

// Titolo del mese: filo nero sopra, mese grande, quanti appuntamenti
function TitoloMese({ label, n }: { label: string; n: number }) {
  const lang = useContext(LinguaCtx)
  return (
    <div className="flex items-baseline gap-3 border-t border-ink pt-3.5 mb-3.5">
      <h3 className="font-sans font-extrabold text-ink text-[24px] sm:text-[28px] tracking-[-.025em] first-letter:uppercase">{label}</h3>
      <span className="font-sans text-[14px] text-meta">{TB[lang].app(n)}</span>
    </div>
  )
}

// «In evidenza» che gira come il muro dei Media Partner (eventi.tuttoitalia.ch/mediapartner): cinque posti,
// ogni 3 secondi una locandina si ribalta e lascia il posto al prossimo evento in cui siamo Media Partner
// (solo eventi non ancora avvenuti, un posto per artista). Con cinque eventi o meno resta ferma.
// Niente rotazione per chi chiede meno movimento (prefers-reduced-motion) o con la scheda nascosta.
function EvidenzaRotante({ pool }: { pool: { e: Evento; altre: number }[] }) {
  const N = Math.min(5, pool.length)
  const [mostrati, setMostrati] = useState<number[]>(() => Array.from({ length: N }, (_, i) => i))
  const [anim, setAnim] = useState<{ s: number; fase: 'out' | 'in' } | null>(null)
  const coda = useRef(N)
  const posto = useRef(0)
  useEffect(() => {
    if (pool.length <= N || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let t: ReturnType<typeof setTimeout>
    const id = setInterval(() => {
      if (document.hidden) return
      const s = posto.current % N
      posto.current++
      setAnim({ s, fase: 'out' })
      t = setTimeout(() => {
        setMostrati(m => {
          let k = coda.current, giri = 0
          while (m.includes(k % pool.length) && giri++ < pool.length) k++
          coda.current = k + 1
          const n = [...m]; n[s] = k % pool.length
          return n
        })
        setAnim({ s, fase: 'in' })
        requestAnimationFrame(() => requestAnimationFrame(() => setAnim(null)))
      }, 380)
    }, 3000)
    return () => { clearInterval(id); clearTimeout(t) }
  }, [pool.length, N])
  return (
    // Sul telefono (Cirano, 22.10.2026): una locandina grande e sotto le altre quattro piccole, un quarto
    // di larghezza ciascuna, cosi' si vedono sempre cinque Media Partner prima del calendario.
    <div className={`grid grid-cols-4 gap-2 md:gap-4 [perspective:1100px] ${N >= 3 ? 'md:grid-cols-[1.3fr_1fr_1fr]' : N === 2 ? 'md:grid-cols-2' : 'md:grid-cols-1'}`}>
      {mostrati.map((idx, s) => {
        const x = pool[idx]
        const cls = anim?.s === s ? (anim.fase === 'out' ? '[transform:rotateX(88deg)] opacity-0' : '[transform:rotateX(-88deg)] opacity-0') : ''
        if (s === 0) return <div key={s} className={`col-span-4 md:col-span-1 grid ${N >= 3 ? 'md:row-span-2' : ''}`}><CardEvidenza e={x.e} altre={x.altre} grande={N >= 3} cls={cls} /></div>
        return (
          <div key={s} className="min-w-0 md:grid">
            <div className="md:hidden"><CardMini e={x.e} cls={cls} /></div>
            <div className="hidden md:grid"><CardEvidenza e={x.e} altre={x.altre} grande={false} cls={cls} /></div>
          </div>
        )
      })}
    </div>
  )
}

// Locandina grande di «In evidenza»: foto piena, sfumatura, etichetta dorata, titolo bianco
function CardEvidenza({ e, grande, altre = 0, cls = '' }: { e: Evento; grande: boolean; altre?: number; cls?: string }) {
  const lang = useContext(LinguaCtx)
  const B = TB[lang]
  const href = eventoPathL(e.slug, lang)
  return (
    <article data-evento-id={e.id} className={`group relative rounded-[22px] overflow-hidden bg-night transition-[transform,opacity] duration-[380ms] ease-[cubic-bezier(.42,.16,.2,1)] [backface-visibility:hidden] ${grande ? 'min-h-[400px] md:min-h-[560px]' : 'min-h-[320px] md:min-h-[272px]'} ${cls}`}>
      <Link href={href} className="absolute inset-0" aria-label={e.title}>
        {e.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img {...imgProps(e.image, grande ? '(min-width: 768px) 520px, 100vw' : '(min-width: 768px) 380px, 100vw', [480, 640, 960, 1200])} alt={e.title} loading="lazy"
            style={stileFotoCentrata(e.focus, grande ? 0.85 : 1.3)} className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
        )}
        <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 via-55% to-transparent" />
        <span className="absolute left-5 right-5 bottom-5 text-white">
          {/* etichetta Media Partner solo sulla locandina grande (scelta di Cirano, 20.10.2026) */}
          {grande && <span className="inline-flex items-center gap-1.5 bg-gradient-to-br from-[#f7d774] to-[#d9a520] text-[#3d2a00] font-sans font-extrabold text-[10.5px] tracking-[.1em] uppercase px-2.5 py-1.5 rounded-full"><Stella /> Media Partner</span>}
          <span className={`block font-sans font-extrabold tracking-[-.02em] leading-[1.06] mb-1.5 ${grande ? 'mt-2.5 text-[30px] sm:text-[40px]' : 'text-[22px] sm:text-[24px]'}`}>{e.title}</span>
          <span className="block font-sans font-semibold text-[14px] text-white/90">{[dataConGiornoEv(e.date, lang) + oraEv(e.time, lang), nomeCitta(e.city, lang)].filter(Boolean).join(' · ')}</span>
          {altre > 0 && <span className="mt-2 inline-block rounded-full bg-white/20 backdrop-blur px-2.5 py-1 font-sans font-bold text-[12.5px] text-white">{B.altreDate(altre)}</span>}
        </span>
      </Link>
      <div className="absolute top-3.5 right-3.5 z-10"><Cuore e={e} sopraLaFoto /></div>
    </article>
  )
}

// Locandina piccola (un quarto dello schermo del telefono) sotto quella grande di «In evidenza»
function CardMini({ e, cls = '' }: { e: Evento; cls?: string }) {
  const lang = useContext(LinguaCtx)
  return (
    <Link href={eventoPathL(e.slug, lang)} data-evento-id={e.id} className={`group block transition-[transform,opacity] duration-[380ms] ease-[cubic-bezier(.42,.16,.2,1)] [backface-visibility:hidden] ${cls}`}>
      <span className="block relative aspect-[4/5] rounded-[12px] overflow-hidden bg-night">
        {e.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img {...imgProps(e.image, sizesCover(null, 0.8, [[null, 25, 'vw']]), [240, 360, 480, 640, 960])} alt={e.title} loading="lazy"
            style={stileFotoCentrata(e.focus, 0.8)} className="absolute inset-0 w-full h-full object-cover" />
        )}
      </span>
      <span className="block font-sans font-bold text-ink text-[12.5px] leading-[1.15] mt-1.5 line-clamp-2 group-hover:text-primary">{e.title}</span>
      <span className="block font-sans text-[11.5px] text-meta leading-tight mt-0.5 truncate">{[dataMini(e.date, lang), nomeCitta(e.city, lang)].filter(Boolean).join(' · ')}</span>
    </Link>
  )
}
const LOC_MINI: Record<Lang, string> = { it: 'it-CH', de: 'de-CH', fr: 'fr-CH', en: 'en-GB' }
const dataMini = (d: string | null | undefined, lang: Lang) => (d ? new Date(`${d.slice(0, 10)}T12:00:00`).toLocaleDateString(LOC_MINI[lang], { day: 'numeric', month: 'short' }) : '')

// «Dettagli» sopra «Biglietti» (20.10.2026): porta alla scheda. Non serve quando il bottone principale e' gia' la scheda.
function BottoneDettagli({ e, href }: { e: Evento; href: string }) {
  const B = TB[useContext(LinguaCtx)]
  if (!e.ticketUrl || e.soldOut) return null
  return (
    <Link href={href} className="inline-flex items-center justify-center h-[40px] px-4 sm:px-5 rounded-full border-[1.5px] border-ink bg-page text-ink font-sans font-bold text-[13.5px] whitespace-nowrap hover:bg-ink hover:text-[rgb(var(--bg))] transition-colors">
      {B.dettagli}
    </Link>
  )
}

// Bottone d'azione: biglietteria ufficiale se la conosciamo, altrimenti la scheda
function BottoneBiglietti({ e, href }: { e: Evento; href: string }) {
  const B = TB[useContext(LinguaCtx)]
  const cls = `inline-flex items-center justify-center h-[40px] px-4 sm:px-5 rounded-full font-sans font-bold text-[13.5px] whitespace-nowrap transition-colors ${
    e.mediaPartner ? 'bg-gradient-to-br from-[#e9b93c] to-[#c98f0e] text-[#2b1d00] hover:brightness-95' : 'border-[1.5px] border-ink bg-page text-ink hover:bg-ink hover:text-[rgb(var(--bg))]'}`
  return e.ticketUrl && !e.soldOut
    ? <a href={e.ticketUrl} target="_blank" rel="noopener" className={cls} {...attrBiglietti(e.id, 1, 'calendario')}>{B.biglietti}</a>
    : <Link href={href} className={cls}>{B.scheda}</Link>
}
