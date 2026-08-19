'use client'
import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { fmtData } from '@/lib/i18n'
import type { Evento } from '@/lib/eventi'

// La mappa (Leaflet) va solo lato client: import dinamico senza SSR.
const EventiMappa = dynamic(() => import('./EventiMappa'), { ssr: false })

// Grafica ispirata al Calendario Eventi di concorsi.tuttoitalia.ch:
// hero verde + ricerca + chip filtro (categoria/città/paese) + 3 viste (lista/griglia/calendario).
// Stile gold per i Media Partner. Tutto interattivo lato client.

const eventoPath = (slug: string) => `/eventi/${slug}/`
const pad2 = (n: number) => String(n).padStart(2, '0')
const plain = (html: string | null, max = 170) => {
  if (!html) return ''
  const t = html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim()
  return t.length > max ? t.slice(0, max - 1).trimEnd() + '…' : t
}
const dataLunga = (e: Evento) => {
  const s = fmtData(e.date, 'it')
  if (!e.dateISO && !e.date) return s
  const d = new Date((e.dateISO || e.date) as string)
  const g = d.toLocaleDateString('it-IT', { weekday: 'long' })
  return `${g.charAt(0).toUpperCase() + g.slice(1)} ${s}`
}
const dataBreve = (e: Evento) => {
  if (!e.date) return ''
  const d = new Date(e.date + 'T00:00:00')
  return d.toLocaleDateString('it-IT', { weekday: 'short', day: '2-digit', month: 'short' })
}
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre']
function raggruppaPerMese(list: Evento[]) {
  const g = new Map<string, Evento[]>()
  for (const e of list) { const k = (e.date || '0000-00').slice(0, 7); if (!g.has(k)) g.set(k, []); g.get(k)!.push(e) }
  return [...g.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([k, ev]) => {
    const [y, mm] = k.split('-')
    return { k, label: `${(MESI[Number(mm) - 1] || '').replace(/^./, c => c.toUpperCase())} ${y}`, ev }
  })
}

export default function EventiCalendario({ eventi }: { eventi: Evento[] }) {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<string | null>(null)
  const [city, setCity] = useState<string | null>(null)
  // La pagina si chiama "Eventi italiani in Svizzera": si apre sulla Svizzera.
  // Le date all'estero (tour americani, tappe tedesche) restano a un clic —
  // "Tutti" — e hanno le loro pagine per paese, ma non devono essere la prima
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
  // "Mostra filtri" — con quaranta pillole in testata gli eventi finivano sotto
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
        return `${e.title} ${e.city || ''} ${e.venue || ''} ${e.category || ''} ${e.country || ''}`
          .toLowerCase().includes(s)
      }
      if (cat && e.category !== cat) return false
      if (city && e.city !== city) return false
      if (paese && e.country !== paese) return false
      if (soloNuovi && !e.nuovo) return false
      return true
    })
  }, [eventi, q, cat, city, paese, soloNuovi])

  const giorniEvento = useMemo(() => new Set(filtrati.map(e => e.date).filter(Boolean) as string[]), [filtrati])
  const eventiCal = useMemo(() => giornoSel ? filtrati.filter(e => e.date === giornoSel) : filtrati, [filtrati, giornoSel])
  const mesi = useMemo(() => raggruppaPerMese(filtrati), [filtrati])
  const mesiCal = useMemo(() => raggruppaPerMese(eventiCal), [eventiCal])

  const chip = (a: boolean) =>
    `text-[13px] leading-none rounded-full px-3.5 py-2 transition-colors whitespace-nowrap ${a ? 'bg-white text-[#0a7343] font-semibold shadow-sm' : 'bg-white/15 text-white hover:bg-white/25'}`
  const vBtn = (a: boolean) => `px-3 py-2 ${a ? 'bg-[#0e8a55] text-white' : 'bg-white text-adlabel hover:text-ink'}`

  return (
    <div>
      {/* ===== HERO VERDE ===== */}
      <div className="bg-gradient-to-b from-[#1aa06a] to-[#0a7343] text-white">
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8 pt-9 pb-7">
          <h1 className="font-cooper font-bold text-[32px] sm:text-[46px] leading-[1.1] tracking-[-.02em]">Eventi Italiani in Svizzera</h1>
          <p className="text-white/85 text-[16px] sm:text-[18px] mt-2">Scopri concerti, spettacoli, feste e festival della comunità italiana</p>
          <a href="https://concorsi.tuttoitalia.ch/SegnalaEvento" target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 mt-3 border border-white/40 rounded-full px-4 py-1.5 text-white text-[14px] font-semibold hover:bg-white/15 transition-colors">
            Manca un evento? Segnalalo
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </a>

          <div className="mt-6 relative">
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0a7343]" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
            <input value={q} onChange={e => { const v = e.target.value; setQ(v); if (v.trim()) { setCat(null); setCity(null); setPaese(null); setSoloNuovi(false) } }}
              placeholder="Cerca per nome, città, artista…" aria-label="Cerca eventi"
              className="w-full rounded-full bg-white text-ink placeholder:text-adlabel py-3.5 pl-12 pr-4 text-[15px] outline-none focus:ring-2 focus:ring-white/60" />
          </div>

          {/* filtri essenziali: categoria principale, citta' svizzere grosse, Svizzera */}
          <div className="mt-4 flex flex-wrap gap-2">
            <button className={chip(!attivo)} onClick={azzera}>Tutti</button>
            {nNuovi > 0 && (
              <button className={chip(soloNuovi)} onClick={() => setSoloNuovi(!soloNuovi)}>
                Novita{soloNuovi ? ' \u2715' : ` (${nNuovi})`}
              </button>
            )}
            {nConcerti > 0 && (
              <button className={chip(cat === 'Concerto')} onClick={() => setCat(cat === 'Concerto' ? null : 'Concerto')}>
                Concerti{cat === 'Concerto' ? ' \u2715' : ` (${nConcerti})`}
              </button>
            )}
            {cittaPrincipali.map(([c, n]) => (
              <button key={c} className={chip(city === c)} onClick={() => setCity(city === c ? null : c)}>
                {c}{city === c ? ' \u2715' : ` (${n})`}
              </button>
            ))}
            {nSvizzera > 0 && (
              <button className={chip(paese === 'Svizzera')} onClick={() => setPaese(paese === 'Svizzera' ? null : 'Svizzera')}>
                Svizzera{paese === 'Svizzera' ? ' \u2715' : ` (${nSvizzera})`}
              </button>
            )}
            <button onClick={() => setFiltriAperti(!filtriAperti)}
              className="text-[13px] leading-none rounded-full px-3.5 py-2 border border-white/45 text-white hover:bg-white/15 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap">
              {filtriAperti ? 'Nascondi filtri' : 'Mostra filtri'}
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"
                className={filtriAperti ? 'rotate-180 transition-transform' : 'transition-transform'}><path d="m6 9 6 6 6-6" /></svg>
            </button>
          </div>

          {/* tutto il resto, solo su richiesta */}
          {filtriAperti && (
            <div className="mt-3 rounded-2xl bg-white/10 p-4 space-y-3">
              <FilaFiltri titolo="Categoria" voci={categorie} valore={cat} scegli={setCat} chip={chip} />
              <FilaFiltri titolo="Citta" voci={citta} valore={city} scegli={setCity} chip={chip} />
              <FilaFiltri titolo="Paese" voci={paesi} valore={paese} scegli={setPaese} chip={chip} />
            </div>
          )}

          {/* viste: dentro il verde, come sul calendario di riferimento */}
          <div className="mt-5 flex justify-center">
            <div className="inline-flex items-center gap-1 rounded-full bg-white/15 p-1">
              <BottoneVista attiva={vista === 'lista'} onClick={() => setVista('lista')} etichetta="Vista elenco">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" /></svg>
              </BottoneVista>
              <BottoneVista attiva={vista === 'griglia'} onClick={() => setVista('griglia')} etichetta="Vista griglia">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg>
              </BottoneVista>
              <BottoneVista attiva={vista === 'calendario'} onClick={() => setVista('calendario')} etichetta="Vista calendario">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
              </BottoneVista>
              <button onClick={() => setVista('mappa')}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold transition-colors ${vista === 'mappa' ? 'bg-white text-[#0a7343]' : 'text-white hover:bg-white/20'}`}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" /><line x1="8" y1="2" x2="8" y2="18" /><line x1="16" y1="6" x2="16" y2="22" /></svg>
                Mostra su cartina
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ===== RISULTATI ===== */}
      <div className="max-w-[1180px] mx-auto px-5 sm:px-8 py-8">
        <div className="flex items-baseline justify-between gap-4 mb-1">
          <h2 className="font-cooper font-bold text-ink text-[22px]">
            Eventi in programma <span className="text-adlabel font-sans font-normal text-[16px]">({filtrati.length} appuntament{filtrati.length === 1 ? 'o' : 'i'})</span>
          </h2>
          {attivo && (
            <button onClick={azzera} className="flex-none font-sans text-[14px] text-[#0a7343] hover:underline">
              Togli i filtri
            </button>
          )}
        </div>

        {vista === 'mappa' ? (
          <EventiMappa eventi={filtrati} />
        ) : vista === 'calendario' ? (
          <div className="grid lg:grid-cols-[300px_1fr] gap-6 mt-5">
            <div className="lg:sticky lg:top-4 self-start">
              <CalendarWidget mese={calMese} setMese={setCalMese} giorniEvento={giorniEvento} giornoSel={giornoSel} setGiornoSel={setGiornoSel} oggi={oggi} />
            </div>
            <div>
              {giornoSel && (
                <div className="flex items-center gap-3 mb-4 text-[14px]">
                  <span className="font-semibold text-ink">Eventi del {new Date(giornoSel + 'T00:00:00').toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
                  <button onClick={() => setGiornoSel(null)} className="text-[#0a7343] underline">mostra tutti</button>
                </div>
              )}
              {eventiCal.length === 0
                ? <p className="font-sans text-corpo py-10 text-center">Nessun evento in questa data.</p>
                : mesiCal.map(m => (
                  <section key={m.k} className="mb-6">
                    {!giornoSel && <h3 className="font-cooper font-semibold text-ink text-[17px] border-b border-line pb-2 mb-3">{m.label}</h3>}
                    <div className="space-y-3">{m.ev.map(e => <CardCompatta key={e.id} e={e} />)}</div>
                  </section>
                ))}
            </div>
          </div>
        ) : filtrati.length === 0 ? (
          <p className="font-sans text-corpo py-14 text-center">Nessun evento trovato con questi filtri.</p>
        ) : mesi.map(m => (
          <section key={m.k} className="mt-6">
            <h3 className="font-cooper font-semibold text-ink text-[17px] border-b border-line pb-2 mb-4">{m.label}</h3>
            {vista === 'lista'
              ? <div className="space-y-4">{m.ev.map(e => <CardLista key={e.id} e={e} />)}</div>
              : <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">{m.ev.map(e => <CardGriglia key={e.id} e={e} />)}</div>}
          </section>
        ))}
      </div>
    </div>
  )
}

// Una riga di pillole con l'etichetta davanti, usata nel pannello dei filtri estesi.
function FilaFiltri({ titolo, voci, valore, scegli, chip }: {
  titolo: string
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
          {v}{valore === v ? ' \u2715' : ` (${n})`}
        </button>
      ))}
    </div>
  )
}

function BottoneVista({ attiva, onClick, etichetta, children }: {
  attiva: boolean; onClick: () => void; etichetta: string; children: React.ReactNode
}) {
  return (
    <button onClick={onClick} aria-label={etichetta} title={etichetta}
      className={`rounded-full px-3.5 py-2 transition-colors ${attiva ? 'bg-white text-[#0a7343]' : 'text-white hover:bg-white/20'}`}>
      {children}
    </button>
  )
}

function CalendarWidget({ mese, setMese, giorniEvento, giornoSel, setGiornoSel, oggi }: {
  mese: string; setMese: (m: string) => void; giorniEvento: Set<string>; giornoSel: string | null; setGiornoSel: (d: string | null) => void; oggi: string | null
}) {
  const [y, m] = mese.split('-').map(Number)
  const first = new Date(y, m - 1, 1)
  const startCol = (first.getDay() + 6) % 7
  const giorni = new Date(y, m, 0).getDate()
  const celle: (number | null)[] = [...Array(startCol).fill(null), ...Array.from({ length: giorni }, (_, i) => i + 1)]
  while (celle.length % 7 !== 0) celle.push(null)
  const label = first.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' }).replace(/^./, c => c.toUpperCase())
  const shift = (d: number) => { let ny = y, nm = m + d; if (nm < 1) { nm = 12; ny-- } if (nm > 12) { nm = 1; ny++ } setMese(`${ny}-${pad2(nm)}`) }
  const nav = (dir: number, lbl: string) => (
    <button onClick={() => shift(dir)} aria-label={lbl} className="p-1.5 rounded-full text-adlabel hover:text-ink hover:bg-line/60">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">{dir < 0 ? <path d="M15 18l-6-6 6-6" /> : <path d="M9 18l6-6-6-6" />}</svg>
    </button>
  )
  return (
    <div className="border border-line rounded-2xl p-4 bg-white shadow-sm">
      <div className="flex items-center justify-between mb-3">
        {nav(-1, 'Mese precedente')}
        <div className="font-cooper font-semibold text-ink text-[15px]">{label}</div>
        {nav(1, 'Mese successivo')}
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {['Lu', 'Ma', 'Me', 'Gi', 'Ve', 'Sa', 'Do'].map(d => <div key={d} className="text-[11px] text-adlabel font-semibold py-1">{d}</div>)}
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

function BadgePoster({ e }: { e: Evento }) {
  return (
    <>
      {e.nuovo && <span className="absolute top-2 left-2 text-[10px] font-bold uppercase tracking-wide bg-[#0e8a55] text-white px-2 py-0.5 rounded-full shadow">New</span>}
      {e.soldOut
        ? <span className="absolute top-2 right-2 text-[10px] font-bold uppercase tracking-wide bg-ink text-white px-2 py-0.5 rounded-full">Sold out</span>
        : e.lastTickets ? <span className="absolute top-2 right-2 text-[10px] font-bold uppercase tracking-wide bg-[#b8860b] text-white px-2 py-0.5 rounded-full">Ultimi biglietti</span> : null}
    </>
  )
}
function Poster({ e, className }: { e: Evento; className: string }) {
  return e.image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={e.image} alt={e.title} loading="lazy" className={`${className} object-cover group-hover:scale-105 transition-transform duration-300`} />
  ) : (
    <div className={`${className} bg-night flex items-center justify-center px-2`}><span className="font-cooper text-white/85 text-[13px] text-center leading-tight">{e.title}</span></div>
  )
}

function CardLista({ e }: { e: Evento }) {
  const gold = e.mediaPartner
  return (
    <article className={`rounded-2xl p-4 sm:p-5 ${gold ? 'border-2 border-[#d4a017] bg-[#fffdf4]' : 'border border-line bg-white'}`}>
      {gold && <div className="mb-3"><span className="inline-block text-[11px] font-bold uppercase tracking-wide text-[#8a6400] bg-[#f6e5b0] rounded-full px-3 py-1">Official Media Partner</span></div>}
      <div className="flex flex-col sm:flex-row gap-4 sm:gap-5">
        <Link href={eventoPath(e.slug)} className="block w-full sm:w-[190px] h-[190px] flex-none rounded-xl overflow-hidden relative group bg-line"><Poster e={e} className="w-full h-full" /><BadgePoster e={e} /></Link>
        <div className="min-w-0 flex-1">
          {e.category && <span className="inline-block text-[11px] font-semibold uppercase tracking-wide text-[#0a7343] mb-1">{e.category}</span>}
          <h4 className="font-cooper font-bold text-ink text-[21px] sm:text-[24px] leading-[1.15]"><Link href={eventoPath(e.slug)} className="hover:text-[#0a7343] transition-colors">{e.title}</Link></h4>
          <div className="font-sans font-semibold text-ink text-[15px] mt-1.5">{dataLunga(e)}{e.time ? `, ore ${e.time}` : ''}</div>
          <div className="font-sans text-corpo text-[14px] mt-0.5">{[e.venue, e.city, e.country].filter(Boolean).join(', ')}</div>
          {e.description && <p className="font-sans text-corpo text-[14px] leading-[22px] mt-2">{plain(e.description)}</p>}
          <Link href={eventoPath(e.slug)} className={`inline-flex items-center gap-1.5 mt-3 rounded-full font-semibold text-[14px] px-5 py-2.5 text-white transition-colors ${gold ? 'bg-[#d4a017] hover:bg-[#b8890f]' : 'bg-[#0e8a55] hover:bg-[#0a7343]'}`}>
            Scopri di più<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </Link>
        </div>
      </div>
    </article>
  )
}

function CardGriglia({ e }: { e: Evento }) {
  const gold = e.mediaPartner
  return (
    <Link href={eventoPath(e.slug)} className={`group flex flex-col rounded-2xl overflow-hidden transition-shadow hover:shadow-lg ${gold ? 'border-2 border-[#d4a017] bg-[#fffdf4]' : 'border border-line bg-white'}`}>
      <div className="relative w-full h-[170px] overflow-hidden bg-line"><Poster e={e} className="w-full h-full" /><BadgePoster e={e} />{gold && <span className="absolute top-2 right-2 text-[10px] font-bold uppercase tracking-wide bg-[#d4a017] text-white px-2 py-0.5 rounded-full">Media Partner</span>}</div>
      <div className="p-4 flex-1 flex flex-col">
        {e.category && <span className="inline-block text-[11px] font-semibold uppercase tracking-wide text-[#0a7343] mb-1">{e.category}</span>}
        <h4 className="font-cooper font-bold text-ink text-[17px] leading-[1.2] group-hover:text-[#0a7343] transition-colors">{e.title}</h4>
        <div className="font-sans font-semibold text-ink text-[13px] mt-1.5">{dataLunga(e)}</div>
        <div className="font-sans text-corpo text-[13px] mt-0.5">{[e.city, e.country].filter(Boolean).join(', ')}</div>
      </div>
    </Link>
  )
}

function CardCompatta({ e }: { e: Evento }) {
  const gold = e.mediaPartner
  return (
    <article className={`rounded-xl ${gold ? 'border-2 border-[#d4a017] bg-[#fffdf4]' : 'border border-line bg-white'}`}>
      {gold && <div className="px-3 pt-3"><span className="inline-block text-[10px] font-bold uppercase tracking-wide text-[#8a6400] bg-[#f6e5b0] rounded-full px-2.5 py-0.5">Media Partner</span></div>}
      <div className="flex items-center gap-3 p-3">
        <Link href={eventoPath(e.slug)} className="block w-[70px] h-[70px] flex-none rounded-lg overflow-hidden relative group bg-line"><Poster e={e} className="w-full h-full" /></Link>
        <div className="min-w-0 flex-1">
          <h4 className={`font-cooper font-bold text-[16px] leading-[1.2] ${gold ? 'text-[#8a6400]' : 'text-ink'}`}><Link href={eventoPath(e.slug)} className="hover:text-[#0a7343] transition-colors">{e.title}</Link></h4>
          <div className="font-sans font-semibold text-[#0a7343] text-[13px] mt-0.5">{dataBreve(e)}</div>
          <div className="font-sans text-corpo text-[13px]">{[e.city, e.country].filter(Boolean).join(', ')}</div>
        </div>
        <Link href={eventoPath(e.slug)} className="flex-none inline-flex items-center gap-1.5 rounded-full bg-ink text-white font-semibold text-[13px] px-4 py-2 hover:bg-[#0a7343] transition-colors">
          Dettagli<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </Link>
      </div>
    </article>
  )
}
