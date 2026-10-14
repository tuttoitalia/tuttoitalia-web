'use client'
import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { createContext, useContext } from 'react'
import type { Lang } from '@/lib/i18n'
import { TE, LOCALE, eventoPathL, dataConGiornoEv, dataRigaEv, meseAnnoEv, oraEv, nomeCitta, nomePaese, nomeCategoria, luogoEv } from '@/lib/eventi-i18n'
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

export default function EventiCalendario({ eventi, lang = 'it' }: { eventi: Evento[]; lang?: Lang }) {
  const t = TE[lang]
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<string | null>(null)
  const [city, setCity] = useState<string | null>(null)
  // La pagina si chiama "Eventi italiani in Svizzera": si apre sulla Svizzera.
  // Le date all'estero (tour americani, tappe tedesche) restano a un clic
  // ("Tutti") e hanno le loro pagine per paese, ma non devono essere la prima
  // cosa che si legge qui.
  const [paese, setPaese] = useState<string | null>(
    () => (eventi.some(e => e.country === 'Svizzera') ? 'Svizzera' : null)
  )
  const [vista, setVista] = useState<'lista' | 'griglia' | 'calendario' | 'mappa'>('lista')
  const [filtriAperti, setFiltriAperti] = useState(false)
  const [calMese, setCalMese] = useState((eventi[0]?.date || '2026-08').slice(0, 7))
  const [giornoSel, setGiornoSel] = useState<string | null>(null)
  const [oggi, setOggi] = useState<string | null>(null)
  useEffect(() => { setOggi(new Date().toISOString().slice(0, 10)) }, [])

  const conteggio = (key: keyof Evento) => {
    const m = new Map<string, number>()
    for (const e of eventi) { const v = e[key] as string | null; if (v) m.set(v, (m.get(v) || 0) + 1) }
    return [...m.entries()].sort((a, b) => b[1] - a[1])
  }
  const categorie = useMemo(() => conteggio('category'), [eventi])
  const citta = useMemo(() => conteggio('city'), [eventi])
  const paesi = useMemo(() => conteggio('country'), [eventi])

  // Filtri in prima fila: quelli che servono a quasi tutti. Il resto sta sotto
  // "Mostra filtri": con quaranta pillole in testata gli eventi finivano sotto
  // due schermate di verde, e su telefono era anche peggio.
  const CITTA_MIN = 4 // sotto questa soglia la citta' va nei filtri estesi
  const cittaPrincipali = useMemo(() => {
    const m = new Map<string, number>()
    for (const e of eventi) if (e.country === 'Svizzera' && e.city) m.set(e.city, (m.get(e.city) || 0) + 1)
    return [...m.entries()].filter(([, n]) => n >= CITTA_MIN).sort((a, b) => b[1] - a[1])
  }, [eventi])
  const setCitta = new Set(cittaPrincipali.map(([c]) => c))
  const nConcerti = categorie.find(([c]) => c === 'Concerto')?.[1] || 0
  const nSvizzera = paesi.find(([c]) => c === 'Svizzera')?.[1] || 0
  const nNuovi = eventi.filter(e => e.nuovo).length
  const [soloNuovi, setSoloNuovi] = useState(false)
  const attivo = !!(cat || city || paese || soloNuovi || q.trim())
  const azzera = () => { setCat(null); setCity(null); setPaese(null); setSoloNuovi(false); setQ('') }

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
      if (cat && e.category !== cat) return false
      if (city && e.city !== city) return false
      if (paese && e.country !== paese) return false
      if (soloNuovi && !e.nuovo) return false
      return true
    })
  }, [eventi, q, cat, city, paese, soloNuovi, lang])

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
          <h1 className="font-cooper font-bold text-[32px] sm:text-[46px] leading-[1.1]">{t.h1}</h1>
          <p className="text-white/85 text-[16px] sm:text-[18px] mt-2">{t.sottotitolo}</p>
          <a href={`https://www.tuttoitalia.ch${lang === 'it' ? '' : `/${lang}`}/segnala-evento`}
            className="inline-flex items-center gap-1.5 mt-3 border border-white/40 rounded-full px-4 py-1.5 text-white text-[14px] font-semibold hover:bg-white/15 transition-colors">
            {t.segnala}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </a>

          <div className="mt-6 relative">
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0a7343]" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
            <input value={q} onChange={e => { const v = e.target.value; setQ(v); if (v.trim()) { setCat(null); setCity(null); setPaese(null); setSoloNuovi(false) } }}
              placeholder={t.cercaPh} aria-label={t.cercaAria}
              className="w-full rounded-full bg-card text-ink placeholder:text-adlabel py-3.5 pl-12 pr-4 text-[15px] outline-none focus:ring-2 focus:ring-white/60" />
          </div>

          {/* filtri essenziali: categoria principale, citta' svizzere grosse, Svizzera */}
          <div className="mt-4 flex flex-wrap gap-2">
            <button className={chip(!attivo)} onClick={azzera}>{t.tutti}</button>
            {nNuovi > 0 && (
              <button className={chip(soloNuovi)} onClick={() => setSoloNuovi(!soloNuovi)}>
                {t.novita}{soloNuovi ? ' \u2715' : ` (${nNuovi})`}
              </button>
            )}
            {nConcerti > 0 && (
              <button className={chip(cat === 'Concerto')} onClick={() => setCat(cat === 'Concerto' ? null : 'Concerto')}>
                {t.concerti}{cat === 'Concerto' ? ' \u2715' : ` (${nConcerti})`}
              </button>
            )}
            {cittaPrincipali.map(([c, n]) => (
              <button key={c} className={chip(city === c)} onClick={() => setCity(city === c ? null : c)}>
                {nomeCitta(c, lang)}{city === c ? ' \u2715' : ` (${n})`}
              </button>
            ))}
            {nSvizzera > 0 && (
              <button className={chip(paese === 'Svizzera')} onClick={() => setPaese(paese === 'Svizzera' ? null : 'Svizzera')}>
                {nomePaese('Svizzera', lang)}{paese === 'Svizzera' ? ' \u2715' : ` (${nSvizzera})`}
              </button>
            )}
            <button onClick={() => setFiltriAperti(!filtriAperti)}
              className="text-[13px] leading-none rounded-full px-3.5 py-2 border border-white/45 text-white hover:bg-white/15 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap">
              {filtriAperti ? t.nascondiFiltri : t.mostraFiltri}
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"
                className={filtriAperti ? 'rotate-180 transition-transform' : 'transition-transform'}><path d="m6 9 6 6 6-6" /></svg>
            </button>
          </div>

          {/* tutto il resto, solo su richiesta */}
          {filtriAperti && (
            <div className="mt-3 rounded-2xl bg-white/10 p-4 space-y-3">
              <FilaFiltri titolo={t.categoria} voci={categorie} valore={cat} scegli={setCat} chip={chip} nome={c => nomeCategoria(c, lang)} />
              <FilaFiltri titolo={t.citta} voci={citta} valore={city} scegli={setCity} chip={chip} nome={c => nomeCitta(c, lang)} />
              <FilaFiltri titolo={t.paese} voci={paesi} valore={paese} scegli={setPaese} chip={chip} nome={c => nomePaese(c, lang)} />
            </div>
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

// Una riga di pillole con l'etichetta davanti, usata nel pannello dei filtri estesi.
function FilaFiltri({ titolo, voci, valore, scegli, chip, nome }: {
  titolo: string
  nome: (v: string) => string
  voci: [string, number][]
  valore: string | null
  scegli: (v: string | null) => void
  chip: (attivo: boolean) => string
}) {
  if (!voci.length) return null
  return (
    <div className="flex flex-wrap gap-2 items-center">
      <span className="text-white/70 text-[12px] uppercase tracking-wide w-[72px] flex-none">{titolo}</span>
      {voci.map(([v, n]) => (
        <button key={v} className={chip(valore === v)} onClick={() => scegli(valore === v ? null : v)}>
          {nome(v)}{valore === v ? ' \u2715' : ` (${n})`}
        </button>
      ))}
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

function CalendarWidget({ mese, setMese, giorniEvento, giornoSel, setGiornoSel, oggi, lang }: {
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
        </div>
        <Link href={eventoPath(e.slug)}
          className="hidden sm:inline-flex flex-none items-center gap-1.5 rounded-lg bg-[#1f2937] text-white text-[13px] font-semibold px-4 py-2.5 hover:bg-black transition-colors">
          {t.dettagli}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </Link>
      </div>
      <Link href={eventoPath(e.slug)}
        className="sm:hidden mt-3 flex items-center justify-center gap-1.5 rounded-lg bg-[#1f2937] text-white text-[13px] font-semibold py-2.5">
        {t.dettagli}
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
      </Link>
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
