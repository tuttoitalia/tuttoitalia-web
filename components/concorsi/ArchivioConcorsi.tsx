'use client'

// Concorsi terminati in forma compatta (ottobre 2026, voluto da Cirano dopo la simulazione): una riga per
// concorso con la locandina 120x120 (come l'elenco del gestionale, /admin/concorsi), divisi per anno, i primi 8 visibili e gli altri con «Mostra tutti».
// I nomi dei vincitori si aprono con un clic. Tutte le righe e tutti i nomi sono comunque nell'HTML della
// pagina (nascosti con hidden): li legge anche chi indicizza.
import { useState } from 'react'
import Link from 'next/link'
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

const T: Record<LangConc, { tutti: (n: number) => string; senzaData: string; anno: string }> = {
  it: { tutti: n => `Mostra tutti (${n})`, senzaData: 'Senza data', anno: 'Anno' },
  de: { tutti: n => `Alle anzeigen (${n})`, senzaData: 'Ohne Datum', anno: 'Jahr' },
  fr: { tutti: n => `Tout afficher (${n})`, senzaData: 'Sans date', anno: 'Année' },
  en: { tutti: n => `Show all (${n})`, senzaData: 'No date', anno: 'Year' },
}
const PRIMI = 8

export default function ArchivioConcorsi({ righe, lang }: { righe: RigaArchivio[]; lang: LangConc }) {
  const t = T[lang] || T.it
  const chiave = (r: RigaArchivio) => r.anno || '~'
  const anni = [...new Set(righe.map(chiave))].sort((a, b) => b.localeCompare(a))   // '~' (senza data) in fondo
  const [anno, setAnno] = useState(anni[0])
  const [tutti, setTutti] = useState(false)
  const [aperti, setAperti] = useState<Set<string>>(new Set())

  const scelte = righe.filter(r => chiave(r) === anno)
  const apri = (id: string) => setAperti(s => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n })

  return (
    <div>
      {anni.length > 1 && (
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
          const visibile = chiave(r) === anno && (tutti || scelte.indexOf(r) < PRIMI)
          const aperto = aperti.has(r.id)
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
                      <li key={i} className="rounded-full border border-line bg-card px-2.5 py-0.5 font-sans text-[14px] text-ink">{v}</li>
                    ))}
                  </ul>
                </div>
              )}
            </li>
          )
        })}
      </ul>

      {!tutti && scelte.length > PRIMI && (
        <button type="button" onClick={() => setTutti(true)}
          className="mt-4 rounded-full border border-ink bg-page px-5 py-2 font-sans text-[15px] font-medium text-ink hover:bg-card">
          {t.tutti(scelte.length)}
        </button>
      )}
    </div>
  )
}
