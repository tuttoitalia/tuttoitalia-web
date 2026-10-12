'use client'

// Badge di stato e pulsante "Partecipa" in cima alla pagina di un concorso, allineati allo stato vero dato dal
// gestionale (vedi StatoLive.tsx). Partono dal valore del build, quindi la pagina e' completa anche senza JavaScript.
import type { FaseConcorso } from '@/lib/concorsi'
import { BadgeFase } from './CardConcorso'
import { faseEffettiva, useStatoLive } from './StatoLive'

export function BadgeFaseLive({ slug, fase }: { slug: string; fase: FaseConcorso }) {
  return <BadgeFase fase={faseEffettiva(fase, useStatoLive(slug))} />
}

/** Il pulsante che porta al modulo: c'e' solo finche' le iscrizioni sono aperte o in apertura. */
export function AncoraPartecipa({ slug, fase }: { slug: string; fase: FaseConcorso }) {
  const f = faseEffettiva(fase, useStatoLive(slug))
  if (f !== 'aperto' && f !== 'non_ancora') return null
  return <a href="#partecipa" className="conc-btn mt-6">{f === 'aperto' ? 'Partecipa al concorso' : 'Come partecipare'}</a>
}
