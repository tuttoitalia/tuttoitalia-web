'use client'

import Link from 'next/link'
import type { Lang } from '@/lib/i18n'
import { CITTA, DISPONIBILI, ELENCHI, PERCHE, piuVicini, useCittaLettore, type LocaleVicino } from './RistorantiCitta'

// Riquadro nella colonna destra della rubrica Gastronomia, sotto gli appuntamenti: i 3 migliori
// ristoranti italiani e le 3 migliori pizzerie della citta del lettore (stessa scelta della guida),
// poi il link alla guida completa di quella citta (/rubrica/<slug>/guida?citta=...).
// Se si conosce la posizione del lettore (IP o «Modifica posizione») i 3 + 3 sono i locali piu'
// vicini a lui, con la distanza: da Wettingen quelli di Baden e dintorni, non del centro di Zurigo.
const T: Record<Lang, { titolo: (a: string) => string; vicino: (l: string) => string; ristoranti: string; pizzerie: string; scopri: (di: string) => string }> = {
  it: { titolo: a => `Il meglio ${a} e dintorni`, vicino: l => `Il meglio vicino a ${l}`, ristoranti: 'Ristoranti italiani', pizzerie: 'Pizzerie', scopri: di => `Scopri tutta la ristorazione italiana ${di}` },
  de: { titolo: a => `Das Beste ${a} und Umgebung`, vicino: l => `Das Beste in der Nähe von ${l}`, ristoranti: 'Italienische Restaurants', pizzerie: 'Pizzerien', scopri: di => `Die ganze italienische Gastronomie ${di}` },
  fr: { titolo: a => `Le meilleur ${a} et environs`, vicino: l => `Le meilleur près de ${l}`, ristoranti: 'Restaurants italiens', pizzerie: 'Pizzerias', scopri: di => `Toute la restauration italienne ${di}` },
  en: { titolo: a => `The best ${a} and around`, vicino: l => `The best near ${l}`, ristoranti: 'Italian restaurants', pizzerie: 'Pizzerias', scopri: di => `All Italian restaurants ${di}` },
}

const LONTANO_KM = 40

// Distanza in km per il lettore: «3 km», sotto 1 km «800 m».
const distanza = (km: number) => (km < 1 ? `${Math.max(100, Math.round(km * 10) * 100)} m` : `${Math.round(km)} km`)

function Lista({ titolo, locali }: { titolo: string; locali: LocaleVicino[] }) {
  if (!locali.length) return null
  return (
    <div className="mt-3">
      <h3 className="font-cooper font-bold text-[12px] tracking-[.12em] uppercase text-primary">{titolo}</h3>
      <ol className="mt-1 divide-y divide-line">
        {locali.slice(0, 3).map((l, i) => (
          <li key={l.nome} className="py-2.5 flex gap-2.5">
            <span className="font-cooper font-bold text-[16px] leading-[22px] text-primary w-3.5 shrink-0 tabular-nums">{i + 1}</span>
            <div className="min-w-0">
              {l.sito
                ? <a href={l.sito} target="_blank" rel="noopener noreferrer" className="font-cooper font-semibold text-[16px] leading-[22px] text-ink hover:text-primary transition-colors">{l.nome}</a>
                : <span className="font-cooper font-semibold text-[16px] leading-[22px] text-ink">{l.nome}</span>}
              <p className="font-sans text-[13px] leading-[19px] text-corpo">{l.indirizzo}, {l.localita}{l.km != null ? ` · ${distanza(l.km)}` : ''}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

export default function RistorantiVicini({ lang, slug }: { lang: Lang; slug: string }) {
  const { citta, luogo, pos: posLettore } = useCittaLettore()
  // Lontano da tutti i locali della guida (es. Coira, Sion): niente «vicino a», l'elenco dell'area piu' vicina
  const pos = posLettore && (piuVicini(posLettore)[0]?.km ?? Infinity) <= LONTANO_KM ? posLettore : null
  if (!DISPONIBILI.length) return null
  const t = T[lang]
  const area = CITTA.find(c => c.k === citta)!
  const elenco = ELENCHI[citta] || { ristoranti: [], pizzerie: [] }
  const ristoranti: LocaleVicino[] = pos ? piuVicini(pos, 'ristoranti') : (elenco.ristoranti || []).map(l => ({ ...l, area: citta, tipo: 'ristoranti' }))
  const pizzerie: LocaleVicino[] = pos ? piuVicini(pos, 'pizzerie') : (elenco.pizzerie || []).map(l => ({ ...l, area: citta, tipo: 'pizzerie' }))
  return (
    <section aria-labelledby="ristoranti-vicini" className="mb-6 rounded-xl border border-line bg-card p-4">
      <h2 id="ristoranti-vicini" className="font-cooper font-bold text-[19px] leading-[22px] text-ink">{pos && luogo ? t.vicino(luogo.nome) : t.titolo(area.a[lang])}</h2>
      {/* Perche' questa citta: la localita rilevata (IP) o scritta dal lettore */}
      {luogo && <p className="font-sans text-[13px] leading-[19px] text-corpo mt-1">{PERCHE[lang](luogo)}</p>}
      <Lista titolo={t.ristoranti} locali={ristoranti} />
      <Lista titolo={t.pizzerie} locali={pizzerie} />
      <Link href={`/rubrica/${slug}/guida?citta=${citta}`}
        className="mt-3 inline-flex items-center gap-1.5 font-cooper font-bold text-[14px] leading-5 text-primary hover:underline underline-offset-2">
        {t.scopri(area.di[lang])}
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true" className="shrink-0"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
      </Link>
    </section>
  )
}
