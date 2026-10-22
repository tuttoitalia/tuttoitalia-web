'use client'

import Link from 'next/link'
import type { Lang } from '@/lib/i18n'
import { CITTA, DISPONIBILI, ELENCHI, PERCHE, useCittaLettore, type Locale } from './RistorantiCitta'

// Riquadro nella colonna destra della rubrica Gastronomia, sotto gli appuntamenti: i 3 migliori
// ristoranti italiani e le 3 migliori pizzerie della citta del lettore (stessa scelta della guida),
// poi il link alla guida completa di quella citta (/rubrica/<slug>/guida?citta=...).
const T: Record<Lang, { titolo: (c: string) => string; ristoranti: string; pizzerie: string; scopri: (c: string) => string }> = {
  it: { titolo: c => `Il meglio a ${c} e dintorni`, ristoranti: 'Ristoranti italiani', pizzerie: 'Pizzerie', scopri: c => `Scopri tutta la ristorazione italiana di ${c}` },
  de: { titolo: c => `Das Beste in ${c} und Umgebung`, ristoranti: 'Italienische Restaurants', pizzerie: 'Pizzerien', scopri: c => `Die ganze italienische Gastronomie in ${c}` },
  fr: { titolo: c => `Le meilleur à ${c} et environs`, ristoranti: 'Restaurants italiens', pizzerie: 'Pizzerias', scopri: c => `Toute la restauration italienne à ${c}` },
  en: { titolo: c => `The best in ${c} and around`, ristoranti: 'Italian restaurants', pizzerie: 'Pizzerias', scopri: c => `All Italian restaurants in ${c}` },
}

function Lista({ titolo, locali }: { titolo: string; locali: Locale[] }) {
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
              <p className="font-sans text-[13px] leading-[19px] text-corpo">{l.indirizzo}, {l.localita}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

export default function RistorantiVicini({ lang, slug }: { lang: Lang; slug: string }) {
  const { citta, luogo } = useCittaLettore()
  if (!DISPONIBILI.length) return null
  const t = T[lang]
  const nome = CITTA.find(c => c.k === citta)!.nome[lang]
  const elenco = ELENCHI[citta] || { ristoranti: [], pizzerie: [] }
  return (
    <section aria-labelledby="ristoranti-vicini" className="mb-6 rounded-xl border border-line bg-card p-4">
      <h2 id="ristoranti-vicini" className="font-cooper font-bold text-[19px] leading-[22px] text-ink">{t.titolo(nome)}</h2>
      {/* Perche' questa citta: la localita rilevata (IP) o scritta dal lettore */}
      {luogo && <p className="font-sans text-[13px] leading-[19px] text-corpo mt-1">{PERCHE[lang](luogo)}</p>}
      <Lista titolo={t.ristoranti} locali={elenco.ristoranti || []} />
      <Lista titolo={t.pizzerie} locali={elenco.pizzerie || []} />
      <Link href={`/rubrica/${slug}/guida?citta=${citta}`}
        className="mt-3 inline-flex items-center gap-1.5 font-cooper font-bold text-[14px] leading-5 text-primary hover:underline underline-offset-2">
        {t.scopri(nome)}
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true" className="shrink-0"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
      </Link>
    </section>
  )
}
