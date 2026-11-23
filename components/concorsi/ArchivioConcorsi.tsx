'use client'

// Concorsi terminati, versione «mosaico per anno» (Soluzione C della simulazione, scelta da Cirano il 23.11.2026):
// in cima una fascia scura con i numeri dell'archivio, poi ogni anno con il numero grande a sinistra (fisso mentre
// si scorre, con i suoi concorsi, biglietti e vincitori) e a destra un mosaico di card fotografiche nello stile di
// «Chi ha già vinto». Si vedono l'anno scelto e i due precedenti, 7 card per anno e le altre con «Mostra tutti».
// Tutte le card e tutti i nomi dei vincitori restano nell'HTML della pagina (nascosti con hidden): li legge
// anche chi indicizza.
import { useState } from 'react'
import Link from '@/components/Link'
import ImmagineConcorso from './ImmagineConcorso'
import type { LangConc } from './formato'

export type RigaArchivio = {
  id: string
  href: string
  titolo: string
  anno: string | null
  meta: string            // "11 aprile 2026 · X-Tra, Zurigo", gia' nella lingua
  premio: string
  biglietti: number
  vincitori: string[]
  etichettaVincitori: string   // "3 vincitori"
  img: string | null
  alternativa: string | null
  larghezza: number | null
}

type Testi = {
  tutti: (n: number) => string; senzaData: string; anno: string; cerca: string; segnaposto: string
  trovati: (n: number) => string; nessuno: string; pulisci: string
  concorsi: string; biglietti: string; vincitori: string; anni: string; chiudi: string
}
const T: Record<LangConc, Testi> = {
  it: { tutti: n => `Mostra tutti (${n})`, senzaData: 'Senza data', anno: 'Anno', cerca: 'Cerca tra concorsi e vincitori',
    segnaposto: 'Cerca un nome, un artista o una città', trovati: n => n === 1 ? '1 concorso trovato' : `${n} concorsi trovati`, nessuno: 'Nessun concorso o vincitore con questo nome.', pulisci: 'Cancella la ricerca',
    concorsi: 'concorsi', biglietti: 'biglietti regalati', vincitori: 'vincitori', anni: 'anni', chiudi: 'Chiudi' },
  de: { tutti: n => `Alle anzeigen (${n})`, senzaData: 'Ohne Datum', anno: 'Jahr', cerca: 'In Wettbewerben und Gewinnern suchen',
    segnaposto: 'Name, Künstler oder Stadt suchen', trovati: n => n === 1 ? '1 Wettbewerb gefunden' : `${n} Wettbewerbe gefunden`, nessuno: 'Kein Wettbewerb und kein Gewinner mit diesem Namen.', pulisci: 'Suche löschen',
    concorsi: 'Wettbewerbe', biglietti: 'verschenkte Tickets', vincitori: 'Gewinner', anni: 'Jahre', chiudi: 'Schliessen' },
  fr: { tutti: n => `Tout afficher (${n})`, senzaData: 'Sans date', anno: 'Année', cerca: 'Rechercher parmi les concours et les gagnants',
    segnaposto: 'Rechercher un nom, un artiste ou une ville', trovati: n => n === 1 ? '1 concours trouvé' : `${n} concours trouvés`, nessuno: 'Aucun concours ni gagnant avec ce nom.', pulisci: 'Effacer la recherche',
    concorsi: 'concours', biglietti: 'billets offerts', vincitori: 'gagnants', anni: 'ans', chiudi: 'Fermer' },
  en: { tutti: n => `Show all (${n})`, senzaData: 'No date', anno: 'Year', cerca: 'Search contests and winners',
    segnaposto: 'Search a name, an artist or a city', trovati: n => n === 1 ? '1 contest found' : `${n} contests found`, nessuno: 'No contest or winner with this name.', pulisci: 'Clear search',
    concorsi: 'contests', biglietti: 'tickets given away', vincitori: 'winners', anni: 'years', chiudi: 'Close' },
}
const LOC: Record<LangConc, string> = { it: 'de-CH', de: 'de-CH', fr: 'fr-CH', en: 'en-GB' }
// ricerca senza accenti ne' maiuscole: «zurich» trova «Zürich», «nicolo» trova «Nicolò»
const norm = (x: string) => x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
const PRIMI = 7
const ANNI_VISIBILI = 3

export default function ArchivioConcorsi({ righe, lang }: { righe: RigaArchivio[]; lang: LangConc }) {
  const t = T[lang] || T.it
  // I «Concorso Tuttoitalia» generici senza foto (Cirano, 24.11.2026): contano nei numeri in alto ma non si mostrano
  const tutteRighe = righe
  righe = righe.filter(r => !(!r.img && !r.alternativa && /^concorso tuttoitalia$/i.test(r.titolo.trim())))
  const num = (n: number) => n.toLocaleString(LOC[lang] || 'de-CH').replace(/[’']/g, '.')
  const chiave = (r: RigaArchivio) => r.anno || '~'
  const anni = [...new Set(righe.map(chiave))].sort((a, b) => b.localeCompare(a))   // '~' (senza data) in fondo
  const [anno, setAnno] = useState(anni[0])
  const [tutti, setTutti] = useState<Set<string>>(new Set())
  const [aperti, setAperti] = useState<Set<string>>(new Set())
  const [q, setQ] = useState('')

  const parole = norm(q).split(/\s+/).filter(Boolean)
  const cercando = parole.length > 0
  const vincitoreTrovato = (v: string) => cercando && parole.every(p => norm(v).includes(p))
  const corrisponde = (r: RigaArchivio) => {
    const testo = norm([r.titolo, r.meta, r.premio, r.anno || '', ...r.vincitori].join(' '))
    return parole.every(p => testo.includes(p))
  }
  const trovate = cercando ? righe.filter(corrisponde) : []
  const apri = (id: string) => setAperti(s => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n })

  const somma = (l: RigaArchivio[]) => ({
    concorsi: l.length,
    biglietti: l.reduce((s, r) => s + r.biglietti, 0),
    vincitori: l.reduce((s, r) => s + r.vincitori.length, 0),
  })
  const tot = somma(tutteRighe)
  const numerici = anni.filter(a => a !== '~').map(Number)
  const nAnni = numerici.length ? Math.max(...numerici) - Math.min(...numerici) + 1 : 0
  const iAnno = anni.indexOf(anno)

  const card = (r: RigaArchivio, i: number, visibile: boolean) => {
    const grande = i === 0
    const aperto = aperti.has(r.id) !== (cercando && r.vincitori.some(vincitoreTrovato))
    return (
      <li key={r.id} hidden={!visibile} className={`${grande ? 'col-span-2 row-span-2' : ''} min-w-0`}>
        <div className="group relative h-full overflow-hidden rounded-[14px] bg-[#222] shadow-[0_10px_24px_-16px_rgba(0,0,0,.45)] transition-transform duration-300 hover:-translate-y-1 dark:shadow-none">
          <ImmagineConcorso src={r.img} alternativa={r.alternativa} larghezza={r.larghezza} riempi
            className="absolute inset-0 h-full w-full transition-transform duration-500 group-hover:scale-105" />
          <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_30%,rgba(0,0,0,.9))]" />
          <Link href={r.href} className="absolute inset-0 flex flex-col justify-end gap-1 p-3">
            <span className={`font-cooper font-bold leading-[1.02] text-white ${grande ? 'text-[26px] sm:text-[34px]' : 'text-[18px] sm:text-[20px]'}`}>{r.titolo}</span>
            <span className="font-sans text-[12px] leading-4 text-[#ddd]">{[r.premio, r.meta.split(' · ')[0]].filter(Boolean).join(' · ')}</span>
          </Link>
          {r.vincitori.length > 0 && (
            <button type="button" aria-expanded={aperto} aria-controls={`vinc-${r.id}`} onClick={() => apri(r.id)}
              className="absolute left-3 top-3 rounded-full bg-gradient-to-br from-[#f2c84b] to-[#c98f0e] px-2 py-1 font-cooper text-[13px] font-bold leading-none text-[#241800] hover:brightness-110">
              {r.etichettaVincitori}
            </button>
          )}
          {r.vincitori.length > 0 && (
            <div id={`vinc-${r.id}`} hidden={!aperto} className="absolute inset-0 overflow-y-auto bg-black/85 p-3 pt-11 backdrop-blur-sm">
              <button type="button" onClick={() => apri(r.id)} aria-label={t.chiudi}
                className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full text-white hover:bg-white/15">
                <svg aria-hidden width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
              <ul className="flex flex-wrap gap-1.5">
                {r.vincitori.map((v, k) => (
                  <li key={k} className={`rounded-full px-2.5 py-0.5 font-sans text-[13px] ${vincitoreTrovato(v) ? 'bg-[#f2c84b] font-semibold text-[#241800]' : 'bg-white/10 text-white'}`}>{v}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </li>
    )
  }

  const griglia = 'grid grid-cols-2 auto-rows-[180px] gap-3 sm:grid-cols-3 sm:auto-rows-[170px] lg:grid-cols-4'

  return (
    <div>
      {/* Fascia con i numeri dell'archivio */}
      <dl className="relative mb-6 grid grid-cols-2 overflow-hidden rounded-[18px] bg-[#161616] sm:grid-cols-4">
        <span aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_0%_0%,rgba(242,200,75,.2),transparent_45%)]" />
        {[[tot.concorsi, t.concorsi], [tot.biglietti, t.biglietti], [tot.vincitori, t.vincitori], [nAnni, t.anni]].map(([n, l], i) => (
          <div key={String(l)} className={`relative flex flex-col-reverse px-5 py-4 sm:px-6 sm:py-5 ${i % 2 ? 'border-l border-white/10' : ''} ${i >= 2 ? 'border-t border-white/10 sm:border-t-0' : ''} ${i === 2 ? 'sm:border-l' : ''}`}>
            <dt className="mt-1.5 font-sans text-[12px] font-semibold uppercase tracking-[.14em] text-[#d6d6d6]">{l}</dt>
            <dd className="font-cooper text-[34px] font-bold leading-none text-[#f2c84b] sm:text-[44px]">{num(Number(n))}</dd>
          </div>
        ))}
      </dl>

      <div role="search" className="mb-4">
        <label htmlFor="cerca-concorsi" className="sr-only">{t.cerca}</label>
        <div className="relative max-w-[520px]">
          <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-corpo"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
          <input id="cerca-concorsi" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={t.segnaposto} autoComplete="off"
            className="w-full rounded-full border border-line bg-page py-2.5 pl-10 pr-10 font-sans text-[16px] text-ink placeholder:text-corpo focus:border-ink focus:outline-none" />
          {q && (
            <button type="button" onClick={() => setQ('')} aria-label={t.pulisci}
              className="absolute right-2 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full text-corpo hover:bg-card hover:text-ink">
              <svg aria-hidden width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          )}
        </div>
        {cercando && (
          <p aria-live="polite" className="mt-2 font-sans text-[14px] text-corpo">{trovate.length ? t.trovati(trovate.length) : t.nessuno}</p>
        )}
      </div>

      {!cercando && anni.length > 1 && (
        <div role="group" aria-label={t.anno} className="-mx-4 mb-2 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
          {anni.map(a => (
            <button key={a} type="button" aria-pressed={a === anno} onClick={() => { setAnno(a); requestAnimationFrame(() => document.getElementById('anno-scelto')?.scrollIntoView({ behavior: 'smooth', block: 'start' })) }}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 font-cooper text-[15px] font-bold transition-colors ${a === anno ? 'border-[#161616] bg-[#161616] text-white dark:border-white dark:bg-white dark:text-[#161616]' : 'border-line bg-page text-ink hover:border-ink'}`}>
              {a === '~' ? t.senzaData : a}
              <span className="ml-1.5 inline-block rounded-full bg-gradient-to-br from-[#f2c84b] to-[#c98f0e] px-1.5 font-sans text-[11px] font-bold leading-[18px] text-[#241800]">{righe.filter(r => chiave(r) === a).length}</span>
            </button>
          ))}
        </div>
      )}

      {cercando ? (
        <ul className={`${griglia} mt-4`}>
          {righe.map(r => card(r, trovate.indexOf(r), trovate.includes(r)))}
        </ul>
      ) : null}

      <div hidden={cercando}>
        {anni.map((a, ia) => {
          const delAnno = righe.filter(r => chiave(r) === a)
          const s = somma(delAnno)
          const espanso = tutti.has(a)
          const vis = ia >= iAnno && ia < iAnno + ANNI_VISIBILI
          return (
            // la classe grid vincerebbe su hidden: si mette solo sugli anni visibili
            <section key={a} id={ia === iAnno ? 'anno-scelto' : undefined} hidden={!vis} aria-label={a === '~' ? t.senzaData : a}
              className={`${vis ? 'grid' : 'hidden'} scroll-mt-[calc(var(--hdr-h,80px)+16px)] gap-4 border-t border-line py-7 md:grid-cols-[150px_minmax(0,1fr)] md:gap-6`}>
              <div className="self-start md:sticky md:top-[calc(var(--hdr-h,80px)+16px)]">
                <p className="font-cooper text-[44px] font-bold leading-[.9] text-ink md:text-[64px]">{a === '~' ? t.senzaData : a}</p>
                <p className="mt-2 font-sans text-[13px] font-semibold leading-[1.6] text-corpo">
                  {num(s.concorsi)} {t.concorsi}<span className="md:hidden"> · </span><br className="hidden md:block" />
                  <span className="font-bold text-primary">{num(s.biglietti)}</span> {t.biglietti}<span className="md:hidden"> · </span><br className="hidden md:block" />
                  {num(s.vincitori)} {t.vincitori}
                </p>
              </div>
              <div>
                <ul className={griglia}>
                  {delAnno.map((r, i) => card(r, i, espanso || i < PRIMI))}
                </ul>
                {!espanso && delAnno.length > PRIMI && (
                  <button type="button" onClick={() => setTutti(x => new Set(x).add(a))}
                    className="mt-4 rounded-full border-2 border-[#c9961f] bg-page px-5 py-2 font-cooper text-[16px] font-bold text-[#8a6400] hover:bg-[#f2c84b] hover:text-[#241800] dark:border-[#f2c84b] dark:text-[#f2c84b]">
                    {t.tutti(delAnno.length)}
                  </button>
                )}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
