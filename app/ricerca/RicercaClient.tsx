'use client'

import '@/lib/primo-del-mese'
import Link from '@/components/Link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { langFromPath, type Lang } from '@/lib/i18n'
import { imgW } from '@/lib/img'
import ChiediChat from '@/components/ChiediChat'
import { bandieraSrc } from '@/lib/bandiere'
import { nomePaese } from '@/lib/eventi-i18n'
import type { Gruppo } from '@/lib/ricerca-pagine-fisse'

// Pagina Ricerca (simulazione approvata da Cirano il 22.10.2026). Ogni tipo di risultato ha colore e
// forma propri: evento IN PROGRAMMA (arancio, card grande con la data, sempre in cima, il piu' vicino
// per primo), ARTICOLO (rosso), GALLERIA FOTOGRAFICA (verde: dentro la riga del suo articolo, oppure da
// sola con la copertina ad album), EVENTO PASSATO (grigio, riga compatta). Dopo gli eventi in programma
// un unico elenco dal piu' recente al meno recente, diviso per anni, con i filtri per tipo.
// PAGINE del sito (blu, dal 25.11.2026: Lavora con noi, servizi, rubriche, guide, artisti...) in cima a tutto.
// Dati: /search-index.json (articoli), /search-eventi.json (eventi), /ricerca-gallerie-<lingua>.json,
// /ricerca-pagine-<lingua>.json (lib/ricerca-pagine.ts).

type Art = { s: string; t: string; c: string; d: string; l: string; i: string; k?: string }
type Ev = { s: string; u: string; t: string; d: string; f: string; cy: string; p?: string; v?: string; tk?: string; so?: number; l: string; i: string; k: string }
type Gal = { u: string; a: string | null; t: string; d: string; n: number; cy: string; f: string[]; k: string }
type Pag = { u: string; t: string; d: string; g: Gruppo; k: string }
type Voce =
  | { k: 'a'; d: string; a: Art; g?: Gal }
  | { k: 'g'; d: string; g: Gal }
  | { k: 'p'; d: string; e: Ev }
type Tipo = 'tutto' | 's' | 'fut' | 'a' | 'g' | 'p'

const norm = (s: string) => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
const PASSO = 15
// pagine mostrate prima del bottone «Mostra tutte le pagine»
const PAGINE_SUBITO = 4
// parole che da sole non dicono niente: nella ricerca delle pagine contano solo se non ce ne sono altre
const VUOTE = new Set('di da in con su per tra fra il lo la le gli un una uno del dello della dei degli delle al allo alla ai agli alle nel nella noi voi io mi ci vi come dove und der die das ein eine mit uns im am zu zum zur fur von wie wo avec nous vous et de du des les une pour dans sur au aux comment ou the of and with us you to for on at how where my'.split(' '))

const L: Record<Lang, {
  titolo: string; sub: string; ph: string; cancella: string; tipi: string
  tutto: string; inProgramma: string; articoli: string; gallerie: string; passati: string
  articolo: string; galleria: string; passato: string; tutti: string; dalRecente: string
  oggi: string; domani: string; tra: (n: number) => string; biglietti: string; dettagli: string; esaurito: string
  apriGalleria: string; guardaFoto: string; foto: string; altri: string
  pagine: string; tuttePagine: (n: number) => string; gruppi: Record<Gruppo, string>; nessuno: string; nessunoSub: string; nessunFuturo: string; nessunFuturoSub: string; scrivi: string; scriviSub: string
  chiedi: string; chiediSub: string; legenda: string; locale: string; paesi: string; tuttiPaesi: string
}> = {
  it: {
    titolo: 'Ricerca', sub: 'Articoli, eventi, gallerie fotografiche e pagine di TuttoItalia in un solo posto.', ph: 'Artista, evento, città, argomento', cancella: 'Cancella la ricerca', tipi: 'Tipo di risultato',
    tutto: 'Tutto', inProgramma: 'In programma', articoli: 'Articoli', gallerie: 'Gallerie', passati: 'Eventi passati',
    articolo: 'Articolo', galleria: 'Galleria fotografica', passato: 'Evento passato', tutti: 'Tutti i risultati', dalRecente: 'dal più recente',
    oggi: 'Oggi', domani: 'Domani', tra: n => `Tra ${n} giorni`, biglietti: 'Biglietti', dettagli: 'Dettagli', esaurito: 'Esaurito',
    apriGalleria: 'Apri la galleria', guardaFoto: 'Guarda le foto', foto: 'foto', altri: 'Mostra altri risultati',
    pagine: 'Pagine', tuttePagine: n => `Mostra tutte le ${n} pagine`, gruppi: { pagina: 'Pagina', servizio: 'Servizio', rubrica: 'Rubrica', speciale: 'Speciale', guida: 'Guida', artista: 'Artista', concorso: 'Concorso', calendario: 'Calendario', persona: 'Team' },
    nessuno: 'Nessun risultato', nessunoSub: 'Prova con un’altra parola, per esempio il nome dell’artista o la città.',
    nessunFuturo: 'Nessun evento in programma', nessunFuturoSub: 'Appena esce una nuova data la trovi qui, in cima ai risultati.',
    scrivi: 'Cosa stai cercando?', scriviSub: 'Scrivi almeno due lettere: un artista, una città, un locale o un argomento.',
    chiedi: 'Hai una domanda?', chiediSub: 'Scrivila come la diresti a un amico: rispondiamo con gli articoli e gli eventi del sito.', legenda: 'I colori dei risultati', locale: 'it-CH', paesi: 'Paese', tuttiPaesi: 'Tutti i paesi',
  },
  de: {
    titolo: 'Suche', sub: 'Artikel, Veranstaltungen, Fotogalerien und Seiten von TuttoItalia an einem Ort.', ph: 'Künstler, Event, Stadt, Thema', cancella: 'Suche löschen', tipi: 'Art des Ergebnisses',
    tutto: 'Alles', inProgramma: 'Demnächst', articoli: 'Artikel', gallerie: 'Galerien', passati: 'Vergangene Events',
    articolo: 'Artikel', galleria: 'Fotogalerie', passato: 'Vergangenes Event', tutti: 'Alle Ergebnisse', dalRecente: 'neueste zuerst',
    oggi: 'Heute', domani: 'Morgen', tra: n => `In ${n} Tagen`, biglietti: 'Tickets', dettagli: 'Details', esaurito: 'Ausverkauft',
    apriGalleria: 'Galerie öffnen', guardaFoto: 'Fotos ansehen', foto: 'Fotos', altri: 'Weitere Ergebnisse',
    pagine: 'Seiten', tuttePagine: n => `Alle ${n} Seiten anzeigen`, gruppi: { pagina: 'Seite', servizio: 'Service', rubrica: 'Rubrik', speciale: 'Spezial', guida: 'Guide', artista: 'Künstler', concorso: 'Wettbewerb', calendario: 'Kalender', persona: 'Team' },
    nessuno: 'Keine Ergebnisse', nessunoSub: 'Versuch es mit einem anderen Wort, zum Beispiel dem Namen des Künstlers oder der Stadt.',
    nessunFuturo: 'Keine kommenden Events', nessunFuturoSub: 'Sobald ein neues Datum bekannt ist, steht es hier ganz oben.',
    scrivi: 'Was suchst du?', scriviSub: 'Schreib mindestens zwei Buchstaben: einen Künstler, eine Stadt, ein Lokal oder ein Thema.',
    chiedi: 'Hast du eine Frage?', chiediSub: 'Schreib sie so, wie du sie einem Freund stellen würdest: Wir antworten mit den Artikeln und Events der Seite.', legenda: 'Die Farben der Ergebnisse', locale: 'de-CH', paesi: 'Land', tuttiPaesi: 'Alle Länder',
  },
  fr: {
    titolo: 'Recherche', sub: 'Articles, événements, galeries photos et pages de TuttoItalia au même endroit.', ph: 'Artiste, événement, ville, sujet', cancella: 'Effacer la recherche', tipi: 'Type de résultat',
    tutto: 'Tout', inProgramma: 'À venir', articoli: 'Articles', gallerie: 'Galeries', passati: 'Événements passés',
    articolo: 'Article', galleria: 'Galerie photos', passato: 'Événement passé', tutti: 'Tous les résultats', dalRecente: 'du plus récent',
    oggi: 'Aujourd’hui', domani: 'Demain', tra: n => `Dans ${n} jours`, biglietti: 'Billets', dettagli: 'Détails', esaurito: 'Complet',
    apriGalleria: 'Ouvrir la galerie', guardaFoto: 'Voir les photos', foto: 'photos', altri: 'Plus de résultats',
    pagine: 'Pages', tuttePagine: n => `Voir les ${n} pages`, gruppi: { pagina: 'Page', servizio: 'Service', rubrica: 'Rubrique', speciale: 'Spécial', guida: 'Guide', artista: 'Artiste', concorso: 'Concours', calendario: 'Calendrier', persona: 'Équipe' },
    nessuno: 'Aucun résultat', nessunoSub: 'Essaie un autre mot, par exemple le nom de l’artiste ou la ville.',
    nessunFuturo: 'Aucun événement à venir', nessunFuturoSub: 'Dès qu’une nouvelle date sort, tu la trouves ici, en haut des résultats.',
    scrivi: 'Que cherches-tu ?', scriviSub: 'Écris au moins deux lettres : un artiste, une ville, un lieu ou un sujet.',
    chiedi: 'Vous avez une question ?', chiediSub: 'Écrivez-la comme à un ami : nous répondons avec les articles et les événements du site.', legenda: 'Les couleurs des résultats', locale: 'fr-CH', paesi: 'Pays', tuttiPaesi: 'Tous les pays',
  },
  en: {
    titolo: 'Search', sub: 'TuttoItalia articles, events, photo galleries and pages in one place.', ph: 'Artist, event, city, topic', cancella: 'Clear search', tipi: 'Result type',
    tutto: 'All', inProgramma: 'Coming up', articoli: 'Articles', gallerie: 'Galleries', passati: 'Past events',
    articolo: 'Article', galleria: 'Photo gallery', passato: 'Past event', tutti: 'All results', dalRecente: 'newest first',
    oggi: 'Today', domani: 'Tomorrow', tra: n => `In ${n} days`, biglietti: 'Tickets', dettagli: 'Details', esaurito: 'Sold out',
    apriGalleria: 'Open the gallery', guardaFoto: 'See the photos', foto: 'photos', altri: 'Show more results',
    pagine: 'Pages', tuttePagine: n => `Show all ${n} pages`, gruppi: { pagina: 'Page', servizio: 'Service', rubrica: 'Section', speciale: 'Special', guida: 'Guide', artista: 'Artist', concorso: 'Contest', calendario: 'Calendar', persona: 'Team' },
    nessuno: 'No results', nessunoSub: 'Try another word, for example the artist’s name or the city.',
    nessunFuturo: 'No upcoming events', nessunFuturoSub: 'As soon as a new date is out, you will find it here, at the top.',
    scrivi: 'What are you looking for?', scriviSub: 'Type at least two letters: an artist, a city, a venue or a topic.',
    chiedi: 'Have a question?', chiediSub: 'Ask it the way you would ask a friend: we answer with the articles and events on the site.', legenda: 'Result colours', locale: 'en-GB', paesi: 'Country', tuttiPaesi: 'All countries',
  },
}

const ARANCIO = '#d9480f'
const BLU = '#1d5fb8'
const cittaOk = (c?: string) => (c && !/\d/.test(c) ? c : '')
const g12 = (d: string) => new Date(`${d.slice(0, 10)}T12:00:00`)

const Ico = {
  cam: (c = 'w-[15px] h-[15px]') => <svg aria-hidden viewBox="0 0 24 24" className={c} fill="none" stroke="currentColor" strokeWidth="2.2"><rect x="3" y="6" width="18" height="14" rx="2" /><circle cx="12" cy="13" r="3.5" /><path d="M8 6l1.5-2h5L16 6" /></svg>,
  doc: (c = 'w-[14px] h-[14px]') => <svg aria-hidden viewBox="0 0 24 24" className={c} fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M5 4h11l3 3v13H5z" /><path d="M8 10h8M8 14h8M8 18h5" /></svg>,
  cal: (c = 'w-[14px] h-[14px]') => <svg aria-hidden viewBox="0 0 24 24" className={c} fill="none" stroke="currentColor" strokeWidth="2.4"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>,
  pag: (c = 'w-[14px] h-[14px]') => <svg aria-hidden viewBox="0 0 24 24" className={c} fill="none" stroke="currentColor" strokeWidth="2.4"><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18M7 13h10M7 16.5h6" /></svg>,
  ora: (c = 'w-[14px] h-[14px]') => <svg aria-hidden viewBox="0 0 24 24" className={c} fill="none" stroke="currentColor" strokeWidth="2.4"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>,
}

export default function RicercaClient() {
  const pathname = usePathname()
  const lang = langFromPath(pathname || '/')
  const t = L[lang] || L.it
  const [q, setQ] = useState('')
  const [tipo, setTipo] = useState<Tipo>('tutto')
  const [quanti, setQuanti] = useState(PASSO)
  // filtro per paese degli eventi (compare da solo se gli eventi trovati sono in piu' paesi)
  const [paese, setPaese] = useState('')
  const [pagineAperte, setPagineAperte] = useState(false)
  // Campo gia' attivo all'arrivo (dal bottone «Cerca» dell'header): si scrive subito, senza cliccare.
  // Sul telefono la tastiera si apre solo al tocco del lettore (limite del browser), ma il campo e' pronto.
  const campo = useRef<HTMLInputElement>(null)
  // ?q=parola nell'indirizzo (redirect delle vecchie pagine Webflow, link esterni)
  useEffect(() => {
    try { const v = new URLSearchParams(window.location.search).get('q'); if (v) setQ(v) } catch { /* niente */ }
    campo.current?.focus({ preventScroll: true })
  }, [])
  useEffect(() => {
    try {
      const u = new URL(window.location.href)
      if (q.trim()) u.searchParams.set('q', q.trim()); else u.searchParams.delete('q')
      window.history.replaceState(null, '', u.toString())
    } catch { /* niente */ }
    setTipo('tutto'); setQuanti(PASSO); setPaese(''); setPagineAperte(false)
  }, [q])
  const [dati, setDati] = useState<{ art: Art[]; ev: Ev[]; gal: Gal[]; pag: Pag[] } | null>(null)
  // Quando c'è una conversazione in corso la chat occupa tutta la pagina e la ricerca si nasconde
  // (la chat resta montata: cambiano solo le classi).
  const [chatActive, setChatActive] = useState(false)

  useEffect(() => {
    // un file che manca non blocca gli altri
    const j = <T,>(u: string) => fetch(u).then(r => r.json()).then((d: T[]) => (Array.isArray(d) ? d : [])).catch(() => [] as T[])
    Promise.all([j<Art>('/search-index.json'), j<Ev>('/search-eventi.json'), j<Gal>(`/ricerca-gallerie-${lang}.json`), j<Pag>(`/ricerca-pagine-${lang}.json`)])
      .then(([art, ev, gal, pag]) => setDati({ art: art.filter(a => a.l === lang), ev: ev.filter(e => e.l === lang), gal, pag }))
  }, [lang])

  const oggi = useMemo(() => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' }), [])

  const ris = useMemo(() => {
    if (!dati || q.trim().length < 2) return null
    // Ogni parola deve comparire, intera, nel testo cercabile (titolo + sottotitolo + tag + rubrica +
    // inizio del corpo). Con 2+ parole conta la frase esatta: "del piero" trova Del Piero, non ogni
    // testo con "del" e un Piero qualsiasi. Con 2 parole, se la frase esatta c'e', solo quelle.
    const parole = norm(q).split(/[^a-z0-9]+/).filter(w => w.length >= 2)
    if (!parole.length) return null
    const esc = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const reParole = parole.map(w => new RegExp(`(^|[^a-z0-9])${esc(w)}([^a-z0-9]|$)`))
    const reFrase = parole.length > 1 ? new RegExp(`(^|[^a-z0-9])${parole.map(esc).join('[^a-z0-9]+')}([^a-z0-9]|$)`) : null
    const punteggio = (k: string): number => {
      if (reFrase && reFrase.test(k)) return 2
      return reParole.every(r => r.test(k)) ? 1 : 0
    }
    const filtra = <T,>(l: T[], k: (x: T) => string): T[] => {
      const con = l.map(x => ({ x, s: punteggio(k(x)) })).filter(o => o.s > 0)
      const frase = con.filter(o => o.s === 2)
      return (frase.length && parole.length === 2 ? frase : con).map(o => o.x)
    }
    const art = filtra(dati.art, a => a.k || norm(`${a.t} ${a.c}`))
    const ev = filtra(dati.ev, e => e.k)
    const gal = filtra(dati.gal, g => g.k)

    const fine = (e: Ev) => (e.f || e.d || '').slice(0, 10)
    // paesi degli eventi trovati, col numero: il filtro per paese si apre da solo se sono almeno due
    const perPaese = new Map<string, number>()
    for (const e of ev) if (e.p) perPaese.set(e.p, (perPaese.get(e.p) || 0) + 1)
    const paesi = [...perPaese].sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0]))
    const evF = paese ? ev.filter(e => e.p === paese) : ev
    const fut = evF.filter(e => fine(e) >= oggi).sort((a, b) => a.d.localeCompare(b.d))
    // la galleria di un articolo trovato sta nella sua riga, anche se la parola non e' nella galleria
    const galPerArt = new Map(dati.gal.filter(g => g.a).map(g => [g.a!, g]))
    const voci: Voce[] = []
    const dentro = new Set<string>()
    for (const a of art) {
      const g = galPerArt.get(a.s)
      if (g) dentro.add(g.u)
      voci.push({ k: 'a', d: (a.d || '').slice(0, 10), a, g })
    }
    for (const g of gal) if (!dentro.has(g.u)) voci.push({ k: 'g', d: g.d, g })
    for (const e of evF) if (fine(e) < oggi) voci.push({ k: 'p', d: (e.d || '').slice(0, 10), e })
    voci.sort((x, y) => y.d.localeCompare(x.d))
    // Pagine del sito: ogni parola deve essere l'inizio di una parola della pagina («concors» trova Concorsi),
    // senza le parole vuote («lavora con noi» = «lavora»). Prima chi ha la ricerca nel titolo.
    const piene = parole.filter(w => !VUOTE.has(w))
    const cerca = piene.length ? piene : parole
    const inizia = (testo: string) => { const l = testo.split(' '); return cerca.every(w => l.some(x => (w.length < 3 ? x === w : x.startsWith(w)))) }
    const frase = parole.join(' ')
    const pag = dati.pag.map((p, i) => {
      const tit = norm(p.t).replace(/[^a-z0-9]+/g, ' ').trim()
      const s = tit === frase ? 5 : tit.startsWith(frase) ? 4 : inizia(tit) ? 3 : ` ${p.k} `.includes(` ${frase} `) ? 2 : inizia(p.k) ? 1 : 0
      return { p, s, i }
    }).filter(o => o.s > 0).sort((x, y) => y.s - x.s || x.i - y.i).map(o => o.p)
    return { fut, voci, paesi, pag }
  }, [dati, q, oggi, paese])

  const fmt = (n: number) => n.toLocaleString(t.locale)
  const dataL = (d: string) => (d ? g12(d).toLocaleDateString(t.locale, { day: 'numeric', month: 'short', year: 'numeric' }) : '')
  const tra = (d: string) => { const n = Math.round((g12(d).getTime() - g12(oggi).getTime()) / 864e5); return n <= 0 ? t.oggi : n === 1 ? t.domani : t.tra(n) }
  const mese = (d: string) => g12(d).toLocaleDateString(t.locale, { month: 'short' }).replace('.', '')

  const conta: Record<Tipo, number> | null = ris ? {
    tutto: ris.pag.length + ris.fut.length + ris.voci.length, s: ris.pag.length, fut: ris.fut.length,
    a: ris.voci.filter(v => v.k === 'a').length, g: ris.voci.filter(v => v.k === 'g' || (v.k === 'a' && v.g)).length, p: ris.voci.filter(v => v.k === 'p').length,
  } : null
  const elenco = ris ? ris.voci.filter(v => tipo === 'tutto' || (tipo === 'g' ? v.k === 'g' || (v.k === 'a' && !!v.g) : v.k === tipo)) : []
  const TIPI: [Tipo, string, string | null][] = [['tutto', t.tutto, null], ['s', t.pagine, BLU], ['fut', t.inProgramma, ARANCIO], ['a', t.articoli, 'rgb(var(--primary))'], ['g', t.gallerie, '#0b7a3b'], ['p', t.passati, '#8a8f96']]

  const striscia = (g: Gal, testo: string) => (
    <span className="flex flex-wrap items-center gap-1.5 mt-2.5">
      {g.f.map(u => /* eslint-disable-next-line @next/next/no-img-element */ <img key={u} src={imgW(u, 120)} alt="" loading="lazy" decoding="async" className="w-[46px] h-[46px] object-cover rounded-md" />)}
      <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#e3f1e8] text-[#0b7a3b] dark:bg-[#163222] dark:text-[#4fc07d] font-sans font-bold text-[14px] px-2.5 py-1.5">{Ico.cam()}{testo} · {fmt(g.n)} {t.foto}</span>
    </span>
  )
  // bandiera del paese, piccola, dopo la data
  const bandiera = (e: Ev) => {
    const src = bandieraSrc(e.p)
    return src ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={src} alt={nomePaese(e.p, lang)} title={nomePaese(e.p, lang)} width={18} height={13} className="inline-block align-[-1px] ml-1.5 w-[18px] h-[13px] rounded-[2px] object-cover shadow-[0_0_0_1px_rgba(0,0,0,.12)]" /> : null
  }
  const etichetta = 'inline-flex items-center gap-1.5 font-barlow font-bold text-[14px] tracking-[.08em] uppercase'
  const titoloRiga = 'block font-barlow font-semibold text-ink text-[19px] sm:text-[21px] leading-[1.1] mt-0.5 mb-1 [text-wrap:balance] group-hover:text-primary'
  const griglia = 'grid grid-cols-[96px_minmax(0,1fr)] sm:grid-cols-[120px_minmax(0,1fr)] gap-3 sm:gap-4'

  const riga = (v: Voce, prec: Voce | undefined) => {
    const a0 = v.d.slice(0, 4)
    const divisore = !prec || prec.d.slice(0, 4) !== a0
      ? <div className="flex items-center gap-3 mt-7 mb-1 font-barlow font-bold text-ink text-[22px]">{a0 || '…'}<span aria-hidden className="flex-1 h-px bg-line" /></div> : null
    let corpo: React.ReactNode
    if (v.k === 'a') {
      const a = v.a
      corpo = (
        <div className={`${griglia} py-3.5 border-b border-line`}>
          <Link href={`/news/${a.s}`} tabIndex={-1} aria-hidden className="block">
            {a.i ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={imgW(a.i, 320)} alt="" loading="lazy" decoding="async" className="w-full aspect-[3/2] object-cover rounded-lg" />
              : <span className="block w-full aspect-[3/2] rounded-lg bg-line" />}
          </Link>
          <div className="min-w-0">
            <Link href={`/news/${a.s}`} className="group block">
              <span className={`${etichetta} text-primary`}>{Ico.doc()}{t.articolo}{a.c ? ` · ${a.c}` : ''}</span>
              <span className={titoloRiga}>{a.t}</span>
              <span className="block font-sans text-[14px] text-meta">{dataL(a.d)}</span>
            </Link>
            {v.g && <Link href={v.g.u} className="block w-fit">{striscia(v.g, t.apriGalleria)}</Link>}
          </div>
        </div>
      )
    } else if (v.k === 'g') {
      const g = v.g
      corpo = (
        <Link href={g.u} className={`group ${griglia} py-3.5 border-b border-line`}>
          <span className="block pr-2.5 pt-1.5">
            <span className="foto-pila block !m-0">
              <span className="foto-cop block">{g.f[0] && /* eslint-disable-next-line @next/next/no-img-element */ <img src={imgW(g.f[0], 320)} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" />}</span>
              <span className="foto-badge">{Ico.cam()}{fmt(g.n)}</span>
            </span>
          </span>
          <span className="min-w-0 block">
            <span className={`${etichetta} text-[#0b7a3b] dark:text-[#4fc07d]`}>{Ico.cam('w-[14px] h-[14px]')}{t.galleria}</span>
            <span className={titoloRiga}>{g.t}</span>
            <span className="block font-sans text-[14px] text-meta">{[g.cy, dataL(g.d)].filter(Boolean).join(' · ')}</span>
            {striscia(g, t.guardaFoto)}
          </span>
        </Link>
      )
    } else {
      const e = v.e
      corpo = (
        <Link href={e.u} className={`group ${griglia} items-center py-2.5 border-b border-line`}>
          <span className="w-[58px] rounded-[9px] border border-line bg-[#eef0f2] dark:bg-[#24272d] text-center py-1.5 font-barlow uppercase">
            <span className="block text-ink font-bold text-[24px] leading-none">{g12(e.d).getDate()}</span>
            <span className="block text-meta font-bold text-[13px] tracking-[.05em]">{mese(e.d)}</span>
          </span>
          <span className="min-w-0 block">
            <span className={`${etichetta} text-[#6b7079] dark:text-[#969ca6]`}>{Ico.ora()}{t.passato}</span>
            <span className="block font-barlow font-semibold text-ink text-[19px] leading-[1.1] mt-0.5 group-hover:text-primary">{e.t}</span>
            <span className="block font-sans text-[14px] text-meta mt-0.5">{[e.v, cittaOk(e.cy), dataL(e.d)].filter(Boolean).join(' · ')}{bandiera(e)}</span>
          </span>
        </Link>
      )
    }
    return <li key={`${v.k}:${v.k === 'a' ? v.a.s : v.k === 'g' ? v.g.u : v.e.u}`}>{divisore}{corpo}</li>
  }

  const futuro = (e: Ev) => (
    <li key={e.u} className="relative rounded-2xl border-2 bg-card p-3 grid grid-cols-[auto_minmax(0,1fr)] sm:grid-cols-[auto_minmax(0,1fr)_150px] gap-4 shadow-[0_8px_24px_rgba(217,72,15,.10)]" style={{ borderColor: ARANCIO }}>
      <span className="w-[72px] sm:w-[84px] rounded-xl text-white flex flex-col items-center justify-center py-2 font-barlow uppercase" style={{ background: ARANCIO }}>
        <span className="text-[13px] font-semibold tracking-[.05em] opacity-90">{g12(e.d).toLocaleDateString(t.locale, { weekday: 'short' }).replace('.', '')}</span>
        <span className="text-[34px] sm:text-[40px] font-bold leading-[.9]">{g12(e.d).getDate()}</span>
        <span className="text-[16px] sm:text-[17px] font-bold tracking-[.06em]">{mese(e.d)}</span>
        <span className="text-[13px] font-semibold tracking-[.06em] opacity-90">{e.d.slice(0, 4)}</span>
      </span>
      <span className="min-w-0 flex flex-col gap-1">
        <span className="self-start inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-barlow font-bold text-[14px] tracking-[.07em] uppercase bg-[#fff0e6] dark:bg-[#3a2414]" style={{ color: ARANCIO }}>
          {Ico.cal()}{t.inProgramma} · {tra(e.d)}
        </span>
        <Link href={e.u} className="font-barlow font-bold text-ink text-[23px] sm:text-[26px] leading-[1.05] hover:text-primary after:absolute after:inset-0 after:content-['']">{e.t}</Link>
        <span className="font-sans text-[15px] text-corpo">{[e.v, cittaOk(e.cy), dataL(e.d)].filter(Boolean).join(' · ')}{bandiera(e)}</span>
        <span className="relative z-[1] flex flex-wrap gap-2 mt-1.5">
          {e.so ? <span className="inline-flex items-center rounded-full border-2 border-line px-4 py-1.5 font-barlow font-bold text-[16px] text-meta">{t.esaurito}</span>
            : e.tk ? <a href={e.tk} target="_blank" rel="noopener sponsored" className="inline-flex items-center rounded-full px-4 py-1.5 font-barlow font-bold text-[16px] text-white border-2" style={{ background: ARANCIO, borderColor: ARANCIO }}>{t.biglietti}</a> : null}
          <Link href={e.u} className="inline-flex items-center rounded-full border-2 border-ink px-4 py-1.5 font-barlow font-bold text-[16px] text-ink hover:border-primary hover:text-primary">{t.dettagli}</Link>
        </span>
      </span>
      {e.i ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={imgW(e.i, 320)} alt="" loading="lazy" decoding="async" className="hidden sm:block w-[150px] h-full min-h-[110px] object-cover rounded-[10px]" /> : <span className="hidden sm:block" />}
    </li>
  )

  const cartaPagina = (p: Pag) => {
    const cl = 'group h-full flex gap-3 rounded-2xl border border-line bg-card p-3.5 hover:border-[#1d5fb8] dark:hover:border-[#8fbcf5]'
    const dentro = (
      <>
        <span className="w-10 h-10 flex-none rounded-[10px] grid place-items-center bg-[#e6effb] text-[#1d5fb8] dark:bg-[#1b2a40] dark:text-[#8fbcf5]">{Ico.pag('w-5 h-5')}</span>
        <span className="min-w-0 block">
          <span className={`${etichetta} text-[#1d5fb8] dark:text-[#8fbcf5]`}>{t.gruppi[p.g] || t.gruppi.pagina}</span>
          <span className="block font-barlow font-semibold text-ink text-[20px] sm:text-[22px] leading-[1.1] mt-0.5 [text-wrap:balance] group-hover:text-[#1d5fb8] dark:group-hover:text-[#8fbcf5]">{p.t}</span>
          {p.d && <span className="block font-sans text-[14px] leading-snug text-meta mt-1">{p.d}</span>}
        </span>
      </>
    )
    // sottositi e cartelle statiche (/23-anni/) non sono rotte di Next: link normale
    return <li key={p.u}>{/^https?:|\/$/.test(p.u) ? <a href={p.u} className={cl}>{dentro}</a> : <Link href={p.u} className={cl}>{dentro}</Link>}</li>
  }

  const sezione = (ico: React.ReactNode, sfondo: string, colore: string, titolo: string, extra: string) => (
    <h2 className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mb-3.5 font-barlow font-bold text-ink text-[26px] leading-none">
      <span className="w-9 h-9 rounded-[9px] grid place-items-center flex-none" style={{ background: sfondo, color: colore }}>{ico}</span>
      {titolo} <span className="font-semibold text-meta text-[17px]">{extra}</span>
    </h2>
  )
  const vuoto = (titolo: string, sub?: string) => (
    <div className="rounded-2xl bg-[#f5f6f4] dark:bg-[#17191d] px-5 py-7 text-center">
      <p className="font-barlow font-bold text-ink text-[24px]">{titolo}</p>
      {sub && <p className="font-sans text-corpo text-[15px] mt-1">{sub}</p>}
    </div>
  )
  const visibili = elenco.slice(0, quanti)

  return (
    <div className="container-tt pt-4 pb-14 min-h-[60vh]">
      <section className={chatActive ? 'hidden' : 'rounded-[20px] bg-[#f5f6f4] dark:bg-[#17191d] px-4 sm:px-10 pt-6 sm:pt-9 pb-5'}>
        <h1 className="font-barlow font-bold text-ink text-[38px] sm:text-[52px] leading-[.95]">{t.titolo}</h1>
        <p className="font-sans text-[16px] text-meta mt-1.5">{t.sub}</p>
        <label className="relative block mt-4 max-w-[820px]">
          <span className="sr-only">{t.titolo}</span>
          <svg aria-hidden viewBox="0 0 24 24" className="absolute left-[18px] top-1/2 -translate-y-1/2 w-[22px] h-[22px] text-[#0b7a3b]" fill="none" stroke="currentColor" strokeWidth="2.4"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <input ref={campo} type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={t.ph} enterKeyHint="search" autoComplete="off"
            className="w-full rounded-full border-2 border-line bg-white dark:bg-card pl-[52px] pr-[54px] py-4 font-sans text-[17px] sm:text-[18px] text-[#131313] dark:text-ink placeholder:text-[#62666d] dark:placeholder:text-meta shadow-[0_6px_20px_rgba(0,0,0,.06)] focus:outline-none focus:border-[#0b7a3b] [&::-webkit-search-cancel-button]:hidden" />
          {q && <button type="button" onClick={() => setQ('')} aria-label={t.cancella} className="absolute right-2.5 top-1/2 -translate-y-1/2 w-[38px] h-[38px] rounded-full bg-[#e6e6e6] dark:bg-line text-[#131313] dark:text-ink text-[22px] leading-none grid place-items-center">×</button>}
        </label>
        {conta && (
          <div role="group" aria-label={t.tipi} className="flex gap-2 mt-4 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 pb-0.5">
            {TIPI.map(([k, l, c]) => (
              <button key={k} type="button" onClick={() => { setTipo(k); setQuanti(PASSO) }} aria-pressed={tipo === k} disabled={!conta[k]}
                className={`shrink-0 inline-flex items-center gap-2 rounded-full border-2 px-3.5 py-1.5 font-barlow font-semibold text-[17px] tracking-[.02em] disabled:opacity-45 ${tipo === k ? 'bg-ink border-ink text-page' : 'bg-card border-line text-ink hover:border-ink'}`}>
                {c && <i aria-hidden className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: c }} />}
                {l} <b className={`tabular-nums ${tipo === k ? 'text-page' : 'text-meta'}`}>{fmt(conta[k])}</b>
              </button>
            ))}
          </div>
        )}
        {ris && ris.paesi.length > 1 && (
          <div role="group" aria-label={t.paesi} className="flex items-center gap-2 mt-2.5 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 pb-0.5">
            <span className="shrink-0 font-barlow font-bold uppercase tracking-[.06em] text-[13px] text-meta mr-0.5">{t.paesi}</span>
            {[['', 0] as [string, number], ...ris.paesi].map(([p, n]) => {
              const on = paese === p, src = p ? bandieraSrc(p) : null
              return (
                <button key={p || 'tutti'} type="button" onClick={() => { setPaese(p); setQuanti(PASSO) }} aria-pressed={on}
                  className={`shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-sans font-semibold text-[14px] ${on ? 'bg-ink border-ink text-page' : 'bg-card border-line text-ink hover:border-ink'}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {src && <img src={src} alt="" width={18} height={13} className="w-[18px] h-[13px] rounded-[2px] object-cover shadow-[0_0_0_1px_rgba(0,0,0,.12)]" />}
                  {p ? nomePaese(p, lang) : t.tuttiPaesi}
                  {p && <b className={`tabular-nums font-semibold ${on ? 'text-page' : 'text-meta'}`}>{fmt(n)}</b>}
                </button>
              )
            })}
          </div>
        )}
      </section>

      <div className={chatActive ? 'block' : 'grid min-[1000px]:grid-cols-[minmax(0,1fr)_360px] gap-9 min-[1000px]:gap-12 mt-7'}>
        <section className={chatActive ? 'hidden' : 'min-w-0'} aria-live="polite">
          {!ris ? vuoto(dati ? t.scrivi : '…', dati ? t.scriviSub : undefined)
            : conta!.tutto === 0 ? vuoto(t.nessuno, t.nessunoSub) : (
              <>
                {(tipo === 'tutto' || tipo === 's') && ris.pag.length > 0 && (
                  <div className="mb-9">
                    {sezione(Ico.pag('w-5 h-5'), '#e6effb', BLU, t.pagine, fmt(ris.pag.length))}
                    <ul className="grid sm:grid-cols-2 gap-3">{(tipo === 's' || pagineAperte ? ris.pag : ris.pag.slice(0, PAGINE_SUBITO)).map(cartaPagina)}</ul>
                    {tipo === 'tutto' && !pagineAperte && ris.pag.length > PAGINE_SUBITO && (
                      <button type="button" onClick={() => setPagineAperte(true)} className="mt-3 rounded-full border-2 border-ink bg-card text-ink font-barlow font-bold text-[16px] px-5 py-1.5 hover:border-primary hover:text-primary">{t.tuttePagine(ris.pag.length)}</button>
                    )}
                  </div>
                )}
                {(tipo === 'tutto' || tipo === 'fut') && ris.fut.length > 0 && (
                  <div className="mb-9">
                    {sezione(Ico.cal('w-5 h-5'), '#fff0e6', ARANCIO, t.inProgramma, fmt(ris.fut.length))}
                    <ul className="grid gap-3">{ris.fut.map(futuro)}</ul>
                  </div>
                )}
                {tipo === 'fut' && !ris.fut.length && vuoto(t.nessunFuturo, t.nessunFuturoSub)}
                {tipo !== 'fut' && tipo !== 's' && elenco.length > 0 && (
                  <div>
                    {sezione(Ico.ora('w-5 h-5'), 'rgb(var(--line))', 'rgb(var(--ink))', tipo === 'tutto' ? t.tutti : (TIPI.find(x => x[0] === tipo)?.[1] || ''), `${t.dalRecente} · ${fmt(elenco.length)}`)}
                    <ul className="-mt-5">{visibili.map((v, i) => riga(v, visibili[i - 1]))}</ul>
                    {elenco.length > quanti && (
                      <div className="text-center mt-6">
                        <button type="button" onClick={() => setQuanti(x => x + PASSO)} className="rounded-full border-2 border-ink bg-card text-ink font-barlow font-bold text-[18px] px-7 py-2.5 hover:border-primary hover:text-primary">{t.altri}</button>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
        </section>

        {/* Hai una domanda? (chat): colonna laterale ferma sul computer, sotto i risultati sul telefono; a tutta pagina quando si dialoga */}
        <aside className="min-w-0">
          <div className={chatActive ? '' : 'rounded-[18px] bg-[#f5f6f4] dark:bg-[#17191d] p-5 min-[1000px]:sticky min-[1000px]:top-[calc(var(--hdr-h,64px)+16px)]'}>
            <h2 className="font-barlow font-bold text-ink text-[28px] leading-none">{t.chiedi}</h2>
            {!chatActive && <p className="font-sans text-[15px] text-meta mt-1.5 mb-3">{t.chiediSub}</p>}
            <ChiediChat lang={lang} onActiveChange={setChatActive} />
            {!chatActive && (
              <div className="mt-5 pt-4 border-t border-line">
                <p className="font-barlow font-bold uppercase tracking-[.06em] text-[14px] text-meta mb-2">{t.legenda}</p>
                <ul className="grid gap-1.5 font-sans text-[14px] text-corpo">
                  {TIPI.slice(1).map(([k, l, c]) => <li key={k} className="flex items-center gap-2"><i aria-hidden className="w-3 h-3 rounded inline-block" style={{ background: c! }} />{k === 'g' ? t.galleria : k === 'a' ? t.articolo : k === 'p' ? t.passato : l}</li>)}
                </ul>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}
