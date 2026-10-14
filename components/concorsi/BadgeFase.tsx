import type { FaseConcorso } from '@/lib/concorsi'

const BADGE = 'inline-flex items-center rounded-full px-2.5 py-1 text-[12px] font-semibold uppercase tracking-wide'

/** Etichetta di stato del concorso (a colori sobri, testo sempre leggibile in chiaro e in scuro). */
export function BadgeFase({ fase }: { fase: FaseConcorso }) {
  if (fase === 'aperto') return <span className={`${BADGE} bg-[#0a7d33] text-white`}>Iscrizioni aperte</span>
  if (fase === 'non_ancora') return <span className={`${BADGE} bg-[#8a5a00] text-white`}>In arrivo</span>
  if (fase === 'estratto') return <span className={`${BADGE} bg-ink text-page`}>Concorso concluso</span>
  return <span className={`${BADGE} bg-ink text-page`}>Iscrizioni chiuse</span>
}
