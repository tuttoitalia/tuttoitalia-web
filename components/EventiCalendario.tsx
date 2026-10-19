'use client'
import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { createContext, useContext } from 'react'
import type { Lang } from '@/lib/i18n'
import { TE, LOCALE, eventoPathL, dataConGiornoEv, dataRigaEv, meseAnnoEv, oraEv, nomeCitta, nomeCittaFiltro, nomePaese, nomeCategoria, luogoEv } from '@/lib/eventi-i18n'
import { bandieraSrc } from '@/lib/bandiere'
import { stileFotoCentrata } from '@/lib/foto-focus'
import { imgProps } from '@/lib/img'
import type { Evento } from '@/lib/eventi'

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
export default function EventiCalendario({ eventi, lang = 'it', h1, sottotitolo }: { eventi: Evento[]; lang?: Lang; h1?: string; sottotitolo?: string }) {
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
  const [calMese, setCalMese] = useState((eventi[0]?.date || '2026-08').slice(0, 7))
  const [giornoSel, setGiornoSel] = useState<string | null>(null)
  const [oggi, setOggi] = useState<string | null>(null)
  useEffect(() => { setOggi(new Date().toISOString().slice(0, 10)) }, [])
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
  const attivo = !!(cats.length || cittaSel.length || paesiSel.length || soloNuovi || q.trim())
  const azzera = () => { setCats([]); setCittaSel([]); setPaesiSel([]); setSoloNuovi(false); setQ('') }
  // filtri scelti raggruppati per nome mostrato (piu' grafie della stessa citta' = una pillola)
  const unici = (l: string[], nome: (v: string) => string) => {
    const m = new Map<string, string[]>()
    for (const v of l) { const k = nome(v); if (!m.has(k)) m.set(k, []); m.get(k)!.push(v) }
    return [...m.entries()]
  }

  // Quando si scrive nella ricerca si cerca in TUTTO il calendario: i filtri
  // attivi vengono ignorati (e azzerati alla digitazione, cosi' le pillole non
  // dicono una cosa e la lista un'altra). Cercare "lig" con Locarno acceso
  // rispondeva "0 appuntamenti", che e' falso.
  const filtrati = useMemo(() => {
    const s = q.trim().toLowerCase()
    return eventi.filter(e => {
      if (s) {
        return `${e.title} ${e.city || ''} ${e.venue || ''} ${e.category || ''} ${e.country || ''} ${nomiTradotti(e, lang)}`
          .toLowerCase().includes(s)
      }
      if (cats.length && !cats.includes(e.category || '')) return false
      if (cittaSel.length && !cittaSel.includes(e.city || '')) return false
      if (paesiSel.length && !paesiSel.includes(e.country || '')) return false
      if (soloNuovi && !e.nuovo) return false
      return true
    })
  }, [eventi, q, cats, cittaSel, paesiSel, soloNuovi, lang])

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
      .filter(e => `${e.title} ${e.city || ''} ${e.venue || ''} ${e.category || ''} ${e.country || ''} ${nomiTradotti(e, lang)}`.toLowerCase().includes(s))
      .sort((a, b) => (b.date || '').localeCompare(a.date || '')) // dalla piu' recente
  }, [archivio, q, lang])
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

  // Colore, bordo e ombra presi di peso dal calendario di riferimento
  // (bg-white/20, bordo bianco al 30%, angoli 6px, ombra leggera; acceso =
  // bianco pieno con testo verde).
  const chip = (a: boolean) =>
    `inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors whitespace-nowrap ${
      a ? 'bg-white text-emerald-600 border-white' : 'bg-white/20 text-white border-white/30 hover:bg-white/30 shadow-sm'}`

  return (
    <LinguaCtx.Provider value={lang}>
    <div>
      {/* ===== HERO VERDE ===== */}
      <div className="bg-gradient-to-br from-emerald-500 to-emerald-700 text-white">
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8 pt-9 pb-7">
          <h1 className="font-cooper font-bold text-[32px] sm:text-[46px] leading-[1.1]">{h1 || t.h1}</h1>
          <p className="text-white/85 text-[16px] sm:text-[18px] mt-2">{sottotitolo || t.sottotitolo}</p>
          <a href={`https://www.tuttoitalia.ch${lang === 'it' ? '' : `/${lang}`}/segnala-evento`}
            className="inline-flex items-center gap-1.5 mt-3 border border-white/40 rounded-full px-4 py-1.5 text-white text-[14px] font-semibold hover:bg-white/15 transition-colors">
            {t.segnala}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </a>

          <div className="mt-6 relative">
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0a7343]" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
            <input value={q} onChange={e => { const v = e.target.value; setQ(v); if (v.trim()) { setCats([]); setCittaSel([]); setPaesiSel([]); setSoloNuovi(false) } }}
              placeholder={t.cercaPh} aria-label={t.cercaAria}
              className="w-full rounded-full bg-card text-ink placeholder:text-adlabel py-3.5 pl-12 pr-4 text-[15px] outline-none focus:ring-2 focus:ring-white/60" />
          </div>

          {/* filtri scelti (con la X) + Tutti, Novita', Filtri */}
          <div className="mt-4 flex flex-wrap gap-2">
            {unici(cats, c => nomeCategoria(c, lang)).map(([n, vv]) => (
              <button key={'c' + n} className={chip(true)} onClick={() => setCats(cats.filter(x => !vv.includes(x)))}>{n} {'\u2715'}</button>
            ))}
            {unici(paesiSel, c => nomePaese(c, lang)).map(([n, vv]) => (
              <button key={'p' + n} className={chip(true)} onClick={() => setPaesiSel(paesiSel.filter(x => !vv.includes(x)))}>{n} {'\u2715'}</button>
            ))}
            {unici(cittaSel, c => nomeCittaFiltro(c, lang)).map(([n, vv]) => (
              <button key={'t' + n} className={chip(true)} onClick={() => setCittaSel(cittaSel.filter(x => !vv.includes(x)))}>{n} {'\u2715'}</button>
            ))}
            <button className={chip(!attivo)} onClick={azzera}>{t.tutti}</button>
            {nNuovi > 0 && (
              <button className={chip(soloNuovi)} onClick={() => setSoloNuovi(!soloNuovi)}>
                {t.novita}{soloNuovi ? ' \u2715' : ` (${nNuovi})`}
              </button>
            )}
            <button className={chip(false)} onClick={() => setFiltriAperti(true)} aria-haspopup="dialog">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z" /></svg>
              {t.filtri}
            </button>
          </div>

          {filtriAperti && (
            <FinestraFiltri lang={lang} categorie={categorie} paesi={paesi} citta={citta} eventi={eventi}
              iniziali={{ cats, paesi: paesiSel, citta: cittaSel }}
              chiudi={() => setFiltriAperti(false)}
              applica={f => { setCats(f.cats); setPaesiSel(f.paesi); setCittaSel(f.citta); setQ(''); setFiltriAperti(false) }} />
          )}

          {/* viste: dentro il verde, come sul calendario di riferimento */}
          <div className="mt-5 flex justify-center">
            <div className="inline-flex items-center gap-2 flex-wrap justify-center">
              <BottoneVista attiva={vista === 'lista'} onClick={() => setVista('lista')} etichetta={t.vElenco}>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" /></svg>
              </BottoneVista>
              <BottoneVista attiva={vista === 'griglia'} onClick={() => setVista('griglia')} etichetta={t.vFoto}>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg>
              </BottoneVista>
              <BottoneVista attiva={vista === 'calendario'} onClick={() => setVista('calendario')} etichetta={t.vCalendario}>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
              </BottoneVista>
              <button onClick={() => setVista('mappa')} className={`${chip(vista === 'mappa')} font-semibold`}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" /><line x1="8" y1="2" x2="8" y2="18" /><line x1="16" y1="6" x2="16" y2="22" /></svg>
                {t.vMappa}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ===== RISULTATI ===== */}
      <div className="max-w-[1180px] mx-auto px-5 sm:px-8 py-8">
        <div className="flex items-baseline justify-between gap-4 mb-1">
          <h2 className="font-cooper font-bold text-ink text-[22px]">
            {titoloElenco} <span className="text-adlabel font-sans font-normal text-[16px]">({t.appuntamenti(filtrati.length)})</span>
          </h2>
          {attivo && (
            <button onClick={azzera} className="flex-none font-sans text-[14px] text-[#0a7343] hover:underline">
              {t.togliFiltri}
            </button>
          )}
        </div>

        {vista === 'mappa' ? (
          <EventiMappa eventi={filtrati} lang={lang} />
        ) : vista === 'calendario' ? (
          <div className="grid lg:grid-cols-[300px_1fr] gap-6 mt-5">
            <div className="lg:sticky lg:top-4 self-start">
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
                    {!giornoSel && <h3 className="font-sans font-semibold text-corpo text-[15px] mb-3">{m.label}</h3>}
                    <div className="space-y-3">{m.ev.map(e => <CardRiga key={e.id} e={e} />)}</div>
                  </section>
                ))}
            </div>
          </div>
        ) : filtrati.length === 0 ? (
          <p className={`font-sans text-corpo text-center ${q.trim() ? 'py-8' : 'py-14'}`}>{q.trim() ? t.nessunoRicerca : t.nessunoFiltri}</p>
        ) : mesi.map(m => (
          <section key={m.k} className="mt-6">
            <h3 className="font-sans font-semibold text-corpo text-[15px] mb-4">{m.label}</h3>
            <div className="space-y-3">
              {m.ev.map(e => vista === 'lista'
                ? <CardRiga key={e.id} e={e} />
                : <CardFoto key={e.id} e={e} />)}
            </div>
          </section>
        ))}

        {q.trim() && passati.length > 0 && (
          <section className="mt-12">
            <h2 className="font-cooper font-bold text-ink text-[22px] mb-4">
              {t.giaSvolte} <span className="text-adlabel font-sans font-normal text-[16px]">({passati.length})</span>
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
    </div>
    </LinguaCtx.Provider>
  )
}

// Nomi di citta', paese e categoria nella lingua della pagina, per la ricerca libera.
const nomiTradotti = (e: Evento, lang: Lang) =>
  lang === 'it' ? '' : `${nomeCitta(e.city, lang)} ${nomePaese(e.country, lang)} ${nomeCategoria(e.category, lang)}`

type SceltaFiltri = { cats: string[]; paesi: string[]; citta: string[] }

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
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') chiudi() }
    document.addEventListener('keydown', esc)
    const prima = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', esc); document.body.style.overflow = prima }
  }, [chiudi])

  // Un bottone per nome mostrato: "Lausanne" e "Losanna" nei dati sono la stessa citta'
  // e devono essere una voce sola (sceglierla prende tutte le grafie).
  const perNome = (voci: [string, number][], nome: (v: string) => string) => {
    const m = new Map<string, string[]>()
    for (const [v] of voci) { const k = nome(v); if (!m.has(k)) m.set(k, []); m.get(k)!.push(v) }
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0], LOCALE[lang]))
  }
  const cittaVisibili = useMemo(() => {
    if (!f.paesi.length) return citta
    const ok = new Set(eventi.filter(e => f.paesi.includes(e.country || '')).map(e => e.city))
    return citta.filter(([c]) => ok.has(c))
  }, [citta, eventi, f.paesi])
  const scambia = (l: string[], valori: string[], acceso: boolean) =>
    acceso ? l.filter(x => !valori.includes(x)) : [...new Set([...l, ...valori])]
  const pill = (a: boolean) =>
    `px-4 py-2 rounded-lg border text-[14px] transition-colors ${a ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-card text-ink border-line hover:border-emerald-600'}`

  const sezione = (titolo: string, tutte: string, voci: [string, number][], nome: (v: string) => string, chiave: keyof SceltaFiltri) => (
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
    <div className="fixed inset-0 z-[90] bg-black/60 flex items-end sm:items-center justify-center sm:p-6" onClick={chiudi}>
      <div role="dialog" aria-modal="true" aria-label={t.filtraTitolo} onClick={e => e.stopPropagation()}
        className="bg-card text-ink w-full sm:max-w-[680px] max-h-[92vh] sm:max-h-[88vh] rounded-t-2xl sm:rounded-2xl shadow-xl flex flex-col">
        <div className="overflow-y-auto px-6 pt-6 pb-4 relative">
          <button onClick={chiudi} aria-label={t.chiudi} className="absolute right-4 top-4 p-2 text-adlabel hover:text-ink">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18M6 6l12 12" /></svg>
          </button>
          <h2 className="font-cooper font-bold text-[24px] text-center">{t.filtraTitolo}</h2>
          <p className="text-corpo text-[15px] text-center mt-1">{t.filtraSub}</p>
          {sezione(t.categoria, t.tutteCat, categorie, c => nomeCategoria(c, lang), 'cats')}
          {sezione(t.paese, t.tuttiPaesi, paesi, c => nomePaese(c, lang), 'paesi')}
          {sezione(t.citta, t.tutteCitta, cittaVisibili, c => nomeCittaFiltro(c, lang), 'citta')}
        </div>
        <div className="grid grid-cols-2 gap-3 px-6 py-4 border-t border-line">
          <button onClick={() => setF({ cats: [], paesi: [], citta: [] })}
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
  // Stessa pillola dei filtri: bordo bianco al 30% e ombra leggera, acceso =
  // bianco pieno col simbolo verde.
  return (
    <button onClick={onClick} aria-label={etichetta} title={etichetta}
      className={`inline-flex items-center justify-center px-3 py-1.5 rounded-md border transition-colors ${
        attiva ? 'bg-white text-emerald-600 border-white' : 'bg-white/20 text-white border-white/30 hover:bg-white/30 shadow-sm'}`}>
      {children}
    </button>
  )
}

export function CalendarWidget({ mese, setMese, giorniEvento, giornoSel, setGiornoSel, oggi, lang }: {
  mese: string; setMese: (m: string) => void; giorniEvento: Set<string>; giornoSel: string | null; setGiornoSel: (d: string | null) => void; oggi: string | null; lang: Lang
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
            <button key={i} disabled={!ev && !today} onClick={() => ev && setGiornoSel(sel ? null : iso)}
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

// Data breve per la riga d'elenco: "domenica 4 ottobre" (l'anno lo dice gia'
// il titoletto del mese).
function dataRiga(e: Evento, lang: Lang): string {
  return e.date ? dataRigaEv(e.date, lang) : ''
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
  const t = TE[useContext(LinguaCtx)]
  return (
    <>
      {e.nuovo && (
        <span className="absolute top-2.5 left-2.5 z-10 inline-flex items-center px-3 py-1.5 rounded-md text-xs font-semibold bg-emerald-500 text-white shadow-[0_0_15px_0_rgba(251,191,36,.6)]">
          NEW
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

// --- Vista ELENCO: righe compatte, si scorre in fretta ----------------------
function CardRiga({ e, conAnno = false }: { e: Evento; conAnno?: boolean }) {
  const lang = useContext(LinguaCtx)
  const t = TE[lang]
  const eventoPath = (slug: string) => eventoPathL(slug, lang)
  const gold = e.mediaPartner
  return (
    <article className={`rounded-2xl p-3 ${gold ? 'border-2 border-[#eab308] bg-[#fffbeb]' : 'border border-line bg-card shadow-sm'}`}>
      <div className="flex items-center gap-3 sm:gap-4">
        <Cuore e={e} />
        {/* Media partner: foto piu' grande del 50% (126/156 px invece di 84/104) */}
        <Link href={eventoPath(e.slug)} className={`group relative block flex-none rounded-xl overflow-hidden bg-line ${gold ? 'w-[126px] h-[126px] sm:w-[156px] sm:h-[156px]' : 'w-[84px] h-[84px] sm:w-[104px] sm:h-[104px]'}`}>
          <Poster e={e} className="w-full h-full" ratio={1} lato={gold ? 156 : 104} />
        </Link>
        <div className="min-w-0 flex-1">
          {gold && <div className="mb-1"><BadgeMediaPartner compatto /></div>}
          <h3 className={`font-cooper font-bold leading-tight text-[17px] sm:text-[20px] ${gold ? 'text-[#8a6400]' : 'text-ink'}`}>
            <Link href={eventoPath(e.slug)} className="hover:text-[#0a7343] transition-colors">{e.title}</Link>
          </h3>
          <div className="h-px bg-black/10 my-1.5" />
          <p className="font-sans text-emerald-600 font-medium text-[13px]">{dataRiga(e, lang)}{conAnno && e.date ? ` ${e.date.slice(0, 4)}` : ''}{oraEv(e.time, lang)}</p>
          <p className="font-sans text-corpo text-[13px] mt-0.5 flex items-center gap-1.5">
            <Bandiera paese={e.country} />
            <span className="truncate">{luogoEv(e.city, e.country, lang)}</span>
          </p>
          {/* Sul telefono bottone piccolo sotto il luogo, come su concorsi.tuttoitalia.ch
              (prima era largo quanto tutta la scheda) */}
          <Link href={eventoPath(e.slug)}
            className="sm:hidden mt-2 inline-flex items-center gap-1.5 rounded-lg bg-[#1f2937] text-white text-[13px] font-semibold px-3.5 py-2 hover:bg-black transition-colors">
            {t.dettagli}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </Link>
        </div>
        <Link href={eventoPath(e.slug)}
          className="hidden sm:inline-flex flex-none items-center gap-1.5 rounded-lg bg-[#1f2937] text-white text-[13px] font-semibold px-4 py-2.5 hover:bg-black transition-colors">
          {t.dettagli}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </Link>
      </div>
    </article>
  )
}

// --- Vista FOTO GRANDI: locandina piena, descrizione, invito a leggere ------
function CardFoto({ e }: { e: Evento }) {
  const lang = useContext(LinguaCtx)
  const t = TE[lang]
  const eventoPath = (slug: string) => eventoPathL(slug, lang)
  const gold = e.mediaPartner
  return (
    <article className={`rounded-2xl p-3 sm:p-4 ${gold ? 'border-2 border-[#eab308] bg-[#fffbeb]' : 'border border-line bg-card shadow-sm'}`}>
      <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
        <Link href={eventoPath(e.slug)} className="group relative block w-full sm:w-[370px] h-[190px] sm:h-[210px] flex-none rounded-xl overflow-hidden bg-line">
          <Poster e={e} className="w-full h-full" ratio={1.8} />
          <BadgePoster e={e} />
          <Cuore e={e} sopraLaFoto />
        </Link>
        <div className="min-w-0 flex-1">
          {gold && <div className="mb-2"><BadgeMediaPartner /></div>}
          <h3 className={`font-cooper font-bold leading-[1.15] text-[23px] sm:text-[28px] ${gold ? 'text-[#8a6400]' : 'text-ink'}`}>
            <Link href={eventoPath(e.slug)} className="hover:text-[#0a7343] transition-colors">{e.title}</Link>
          </h3>
          <p className="font-sans font-semibold text-corpo text-[15px] mt-1.5">{dataConGiornoEv(e.date, lang)}{oraEv(e.time, lang)}</p>
          <p className="font-sans text-corpo text-[14px] mt-1 flex items-center gap-1.5">
            <Bandiera paese={e.country} />
            <span>{[e.venue, nomeCitta(e.city, lang), nomePaese(e.country, lang)].filter(Boolean).join(', ')}</span>
          </p>
          {e.description && <p className="font-sans text-corpo text-[14px] leading-[22px] mt-2.5">{plain(e.description, 165)}</p>}
          <Link href={eventoPath(e.slug)}
            className={`inline-flex items-center gap-2 mt-4 rounded-lg font-semibold text-[14px] px-5 py-2.5 text-white transition-colors ${gold ? 'bg-[#d4a017] hover:bg-[#b8890f]' : 'bg-emerald-600 hover:bg-emerald-700'}`}>
            {t.scopri}
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </Link>
        </div>
      </div>
    </article>
  )
}
