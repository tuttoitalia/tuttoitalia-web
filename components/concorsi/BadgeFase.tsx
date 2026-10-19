import type { FaseConcorso } from '@/lib/concorsi'
import type { LangConc } from './formato'
import { TP } from './lingua'

const BADGE = 'inline-flex items-center rounded-full px-2.5 py-1 text-[12px] font-semibold uppercase tracking-wide'

/** Etichetta di stato del concorso (a colori sobri, testo sempre leggibile in chiaro e in scuro). */
export function BadgeFase({ fase, lang = 'it' }: { fase: FaseConcorso; lang?: LangConc }) {
  const t = TP[lang]
  if (fase === 'aperto') return <span className={`${BADGE} bg-[#0a7d33] text-white`}>{t.aperte}</span>
  if (fase === 'non_ancora') return <span className={`${BADGE} bg-[#8a5a00] text-white`}>{t.inArrivo}</span>
  if (fase === 'estratto') return <span className={`${BADGE} bg-ink text-page`}>{t.concluso}</span>
  return <span className={`${BADGE} bg-ink text-page`}>{t.chiuse}</span>
}
