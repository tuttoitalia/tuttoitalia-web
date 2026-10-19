'use client'

// Badge di stato e pulsante "Partecipa" in cima alla pagina di un concorso e nelle card dell'elenco, allineati allo stato vero
// dato dal gestionale (vedi StatoLive.tsx). Partono dal valore del build, quindi la pagina e' completa anche senza JavaScript.
import Link from 'next/link'
import type { FaseConcorso } from '@/lib/concorsi'
import { BadgeFase } from './BadgeFase'
import { faseEffettiva, useStatoLive } from './StatoLive'
import type { LangConc } from './formato'
import { TP } from './lingua'

export function BadgeFaseLive({ slug, fase, lang = 'it' }: { slug: string; fase: FaseConcorso; lang?: LangConc }) {
  return <BadgeFase fase={faseEffettiva(fase, useStatoLive(slug))} lang={lang} />
}

/** Il pulsante che porta al modulo: c'e' solo finche' le iscrizioni sono aperte o in apertura. */
export function AncoraPartecipa({ slug, fase, lang = 'it' }: { slug: string; fase: FaseConcorso; lang?: LangConc }) {
  const f = faseEffettiva(fase, useStatoLive(slug))
  if (f !== 'aperto' && f !== 'non_ancora') return null
  return <a href="#partecipa" className="conc-btn mt-6">{f === 'aperto' ? TP[lang].partecipaConcorso : TP[lang].comePartecipare}</a>
}

/** Il pulsante di una card dell'elenco: «Partecipa» finche' le iscrizioni sono aperte, poi «Scopri il concorso» (porta sempre alla pagina). */
export function PulsanteCardLive({ slug, fase, href, titolo, lang = 'it' }: { slug: string; fase: FaseConcorso; href: string; titolo: string; lang?: LangConc }) {
  const f = faseEffettiva(fase, useStatoLive(slug))
  const testo = f === 'aperto' ? TP[lang].partecipa : TP[lang].scopri
  return <Link href={href} className="conc-btn" aria-label={`${testo}: ${titolo}`}>{testo}</Link>
}
