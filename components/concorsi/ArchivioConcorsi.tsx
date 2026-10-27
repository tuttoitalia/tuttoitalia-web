'use client'

// Concorsi terminati in forma compatta (ottobre 2026, voluto da Cirano dopo la simulazione): una riga per
// concorso con la locandina 120x120 (come l'elenco del gestionale, /admin/concorsi), divisi per anno, i primi 8 visibili e gli altri con «Mostra tutti».
// I nomi dei vincitori si aprono con un clic. Tutte le righe e tutti i nomi sono comunque nell'HTML della
// pagina (nascosti con hidden): li legge anche chi indicizza.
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
  vincitori: string[]
  etichettaVincitori: string   // "3 vincitori"
  img: string | null
  alternativa: string | null
  larghezza: number | null
}

type Testi = { tutti: (n: number) => string; senzaData: string; anno: string; cerca: string; segnaposto: string; trovati: (n: number) => string; nessuno: string; pulisci: string }
const T: Record<LangConc, Testi> = {
  it: { tutti: n => `Mostra tutti (${n})`, senzaData: 'Senza data', anno: 'Anno', cerca: 'Cerca tra concorsi e vincitori',
    segnaposto: 'Cerca un nome, un artista o una città', trovati: n => n === 1 ? '1 concorso trovato' : `${n} concorsi trovati`, nessuno: 'Nessun concorso o vincitore con questo nome.', pulisci: 'Cancella la ricerca' },
  de: { tutti: n => `Alle anzeigen (${n})`, senzaData: 'Ohne Datum', anno: 'Jahr', cerca: 'In Wettbewerben und Gewinnern suchen',
    segnaposto: 'Name, Künstler oder Stadt suchen', trovati: n => n === 1 ? '1 Wettbewerb gefunden' : `${n} Wettbewerbe gefunden`, nessuno: 'Kein Wettbewerb und kein Gewinner mit diesem Namen.', pulisci: 'Suche löschen' },
  fr: { tutti: n => `Tout afficher (${n})`, senzaData: 'Sans date', anno: 'Année', cerca: 'Rechercher parmi les concours et les gagnants',
    segnaposto: 'Rechercher un nom, un artiste ou une ville', trovati: n => n === 1 ? '1 concours trouvé' : `${n} concours trouvés`, nessuno: 'Aucun concours ni gagnant avec ce nom.', pulisci: 'Effacer la recherche' },
  en: { tutti: n => `Show all (${n})`, senzaData: 'No date', anno: 'Year', cerca: 'Search contests and winners',
    segnaposto: 'Search a name, an artist or a city', trovati: n => n === 1 ? '1 contest found' : `${n} contests found`, nessuno: 'No contest or winner with this name.', pulisci: 'Clear search' },
}
// ricerca senza accenti ne' maiuscole: «zurich» trova «Zürich», «nicolo» trova «Nicolò»
const norm = (x: string) => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
const PRIMI = 8

export default function ArchivioConcorsi({ righe, lang }: { righe: RigaArchivio[]; lang: LangConc }) {
  const t = T[lang] || T.it
  const chiave = (r: RigaArchivio) => r.anno || '~'
  const anni = [...new Set(righe.map(chiave))].sort((a, b) => b.localeCompare(a))   // '~' (senza data) in fondo
  const [anno, setAnno] = useState(anni[0])
  const [tutti, setTutti] = useState(false)
  const [aperti, setAperti] = useState<Set<string>>(new Set())
  const [q, setQ] = useState('')

  // Ricerca (Cirano, 24.10.2026): in tutti gli anni insieme, su titolo, data e luogo, premio e nomi dei vincitori.
  // Ogni parola scritta deve comparire da qualche parte nella riga.
  const parole = norm(q).split(/\s+/).filter(Boolean)
  const cercando = parole.length > 0
  const vincitoreTrovato = (v: string) => cercando && parole.every(p => norm(v).includes(p))
  const corrisponde = (r: RigaArchivio) => {
    const testo = norm([r.titolo, r.meta, r.premio, r.anno || '', ...r.vincitori].join(' '))
    return parole.every(p => testo.includes(p))
  }
  const trovate = cercando ? righe.filter(corrisponde) : []

  const scelte = righe.filter(r => chiave(r) === anno)
  const apri = (id: string) => setAperti(s => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n })

  return (
    <div>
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
        <div role="group" aria-label={t.anno} className="mb-3 flex flex-wrap gap-2">
          {anni.map(a => (
            <button key={a} type="button" aria-pressed={a === anno} onClick={() => { setAnno(a); setTutti(false) }}
              className={`rounded-full border px-4 py-1.5 font-sans text-[15px] font-medium transition-colors ${a === anno ? 'border-ink bg-ink text-page' : 'border-line bg-page text-ink hover:border-ink'}`}>
              {a === '~' ? t.senzaData : a} · {righe.filter(r => chiave(r) === a).length}
            </button>
          ))}
        </div>
      )}

      <ul className="border-t border-line">
        {righe.map(r => {
          const visibile = cercando ? trovate.includes(r) : chiave(r) === anno && (tutti || scelte.indexOf(r) < PRIMI)
          // cercando un nome, la lista dei vincitori che lo contiene si apre da sola
          const aperto = aperti.has(r.id) !== (cercando && r.vincitori.some(vincitoreTrovato))
          return (
            <li key={r.id} hidden={!visibile} className="border-b border-line">
              <div className="grid grid-cols-[120px_minmax(0,1fr)] items-start gap-x-4 gap-y-2 py-3 sm:grid-cols-[160px_minmax(0,1fr)_auto]">
                <Link href={r.href} tabIndex={-1} aria-hidden="true" className="block">
                  <ImmagineConcorso src={r.img} alternativa={r.alternativa} larghezza={r.larghezza} riempi
                    className="h-[120px] w-[120px] rounded-lg sm:h-[160px] sm:w-[160px]" />
                </Link>
                <div className="min-w-0">
                  <h3 className="pt-1 font-cooper text-[22px] font-bold leading-[26px] text-ink sm:text-[24px] sm:leading-[28px]">
                    <Link href={r.href} className="hover:text-primary">{r.titolo}</Link>
                  </h3>
                  <p className="mt-0.5 font-sans text-[14px] leading-5 text-corpo">
                    {r.meta}{r.meta && r.premio ? ' · ' : ''}{r.premio && <span className="font-semibold text-primary">{r.premio}</span>}
                  </p>
                </div>
                {r.vincitori.length > 0 && (
                  <button type="button" aria-expanded={aperto} aria-controls={`vinc-${r.id}`} onClick={() => apri(r.id)}
                    className="col-start-2 justify-self-start whitespace-nowrap rounded-full border border-line bg-page px-3 py-1.5 font-sans text-[14px] text-ink hover:border-ink sm:col-start-auto sm:justify-self-end">
                    {r.etichettaVincitori}
                  </button>
                )}
              </div>
              {r.vincitori.length > 0 && (
                <div id={`vinc-${r.id}`} hidden={!aperto} className="pb-3 pl-[136px] sm:pl-[176px]">
                  <ul className="flex flex-wrap gap-1.5">
                    {r.vincitori.map((v, i) => (
                      <li key={i} className={`rounded-full border px-2.5 py-0.5 font-sans text-[14px] ${vincitoreTrovato(v) ? 'border-[#c98f0e] bg-[#fff4cf] font-semibold text-[#241800] dark:bg-[#3a2f0d] dark:text-[#f5d97a]' : 'border-line bg-card text-ink'}`}>{v}</li>
                    ))}
                  </ul>
                </div>
              )}
            </li>
          )
        })}
      </ul>

      {!cercando && !tutti && scelte.length > PRIMI && (
        <button type="button" onClick={() => setTutti(true)}
          className="mt-4 rounded-full border border-ink bg-page px-5 py-2 font-sans text-[15px] font-medium text-ink hover:bg-card">
          {t.tutti(scelte.length)}
        </button>
      )}
    </div>
  )
}
