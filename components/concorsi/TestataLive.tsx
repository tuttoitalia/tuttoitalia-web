'use client'

// Badge di stato e pulsante "Partecipa" in cima alla pagina di un concorso e nelle card dell'elenco, allineati allo stato vero
// dato dal gestionale (vedi StatoLive.tsx). Partono dal valore del build, quindi la pagina e' completa anche senza JavaScript.
import Link from '@/components/Link'
import type { FaseConcorso } from '@/lib/concorsi'
import { BadgeFase } from './BadgeFase'
import { faseEffettiva, useStatoLive } from './StatoLive'
import type { LangConc } from './formato'
import { TP } from './lingua'
import { useGiaPartecipato } from './giaPartecipato'

export const GIA: Record<LangConc, string> = { it: 'Hai già partecipato', de: 'Du hast bereits teilgenommen', fr: 'Tu as déjà participé', en: 'You have already entered' }

export function BadgeFaseLive({ slug, fase, lang = 'it' }: { slug: string; fase: FaseConcorso; lang?: LangConc }) {
  return <BadgeFase fase={faseEffettiva(fase, useStatoLive(slug))} lang={lang} />
}

/** Il pulsante che porta al modulo: c'e' solo finche' le iscrizioni sono aperte o in apertura. */
export function AncoraPartecipa({ slug, fase, lang = 'it' }: { slug: string; fase: FaseConcorso; lang?: LangConc }) {
  const f = faseEffettiva(fase, useStatoLive(slug))
  const gia = useGiaPartecipato(slug)
  if (f !== 'aperto' && f !== 'non_ancora') return null
  // gia' partecipato: etichetta grigia al posto del pulsante (porta comunque al riquadro di conferma)
  if (gia) return <a href="#partecipa" className="conc-btn mt-6 !cursor-default !border-[#c9c6bf] !bg-[#e6e3dd] !text-[#5c5c5c] hover:!bg-[#e6e3dd] dark:!border-white/15 dark:!bg-white/10 dark:!text-[#b9b9b9]">✓ {GIA[lang]}</a>
  return <a href="#partecipa" className="conc-btn mt-6">{f === 'aperto' ? TP[lang].partecipaConcorso : TP[lang].comePartecipare}</a>
}

/** Il pulsante di una card dell'elenco: «Partecipa» finche' le iscrizioni sono aperte, poi «Scopri il concorso» (porta sempre alla pagina). */
export function PulsanteCardLive({ slug, fase, href, titolo, lang = 'it' }: { slug: string; fase: FaseConcorso; href: string; titolo: string; lang?: LangConc }) {
  const f = faseEffettiva(fase, useStatoLive(slug))
  const testo = f === 'aperto' ? TP[lang].partecipa : TP[lang].scopri
  return <Link href={href} className="conc-btn" aria-label={`${testo}: ${titolo}`}>{testo}</Link>
}
