import Link from '@/components/Link'
import type { Lang } from '@/lib/content'
import { hrefPagina } from '@/lib/rubrica-pagine'

// Paginazione in fondo alle pagine della rubrica: link veri (funziona senza JavaScript, e' HTML
// statico), un numero per pagina con ellissi quando sono tante, "piu' recenti" e "piu' vecchie"
// ai lati. Sul telefono i numeri stanno sopra e i due link sotto, ciascuno su meta' riga.
const T: Record<Lang, { nav: string; recenti: string; vecchie: string; vai: string }> = {
  it: { nav: 'Pagine della rubrica', recenti: 'Notizie più recenti', vecchie: 'Notizie più vecchie', vai: 'Pagina' },
  de: { nav: 'Seiten der Rubrik', recenti: 'Neuere Nachrichten', vecchie: 'Ältere Nachrichten', vai: 'Seite' },
  fr: { nav: 'Pages de la rubrique', recenti: 'Actualités plus récentes', vecchie: 'Actualités plus anciennes', vai: 'Page' },
  en: { nav: 'Section pages', recenti: 'Newer news', vecchie: 'Older news', vai: 'Page' },
}

/**
 * I numeri da mostrare: sempre la prima e l'ultima pagina, la corrente con una vicina per lato,
 * il resto diventa un'ellissi ('...'). Se fra due numeri manca una sola pagina si scrive quella
 * (un'ellissi al posto di un numero solo sarebbe piu' larga del numero). Vicino a un estremo si
 * aprono i primi o gli ultimi quattro, cosi' la fila non cambia larghezza a ogni pagina.
 * Non supera mai sette voci: sta in una riga anche a 360 px.
 */
export function numeriPagina(corrente: number, totale: number): (number | 'gap')[] {
  const voci = new Set<number>([1, totale])
  for (let i = corrente - 1; i <= corrente + 1; i++) if (i >= 1 && i <= totale) voci.add(i)
  if (corrente <= 3) for (let i = 1; i <= Math.min(4, totale); i++) voci.add(i)
  if (corrente >= totale - 2) for (let i = Math.max(1, totale - 3); i <= totale; i++) voci.add(i)
  const ordinate = [...voci].sort((a, b) => a - b)
  const out: (number | 'gap')[] = []
  ordinate.forEach((n, i) => {
    const prima = ordinate[i - 1]
    if (prima !== undefined && n - prima === 2) out.push(prima + 1)
    else if (prima !== undefined && n - prima > 2) out.push('gap')
    out.push(n)
  })
  return out
}

const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'
const CASELLA = `inline-flex items-center justify-center min-w-[40px] h-10 px-2 rounded-md border font-cooper font-semibold text-[15px] leading-none ${FOCUS}`
const LATO = `inline-flex items-center gap-2 min-h-10 py-2 px-3.5 rounded-md border border-line bg-card text-ink font-cooper font-semibold text-[15px] leading-[19px] hover:border-ink hover:text-primary transition-colors ${FOCUS}`

function Freccia({ verso }: { verso: 'sinistra' | 'destra' }) {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
      {verso === 'sinistra'
        ? <path d="M13 8H3m4.5-4.5L3 8l4.5 4.5" />
        : <path d="M3 8h10M8.5 3.5L13 8l-4.5 4.5" />}
    </svg>
  )
}

export default function PaginazioneRubrica({ slug, corrente, totale, lang }: { slug: string; corrente: number; totale: number; lang: Lang }) {
  if (totale <= 1) return null
  const t = T[lang]
  const piuRecenti = corrente > 1 ? hrefPagina(slug, corrente - 1) : null
  const piuVecchie = corrente < totale ? hrefPagina(slug, corrente + 1) : null
  return (
    <nav aria-label={t.nav} className="container-tt -mt-6 mb-14">
      {/* Il -mt-6 avvicina la paginazione all'ultima riga dell'elenco (che ha gia' il suo filo sotto: niente doppia linea).
          Telefono: numeri sopra (riga intera), link sotto ciascuno su meta' riga. Da sm: tutto su una riga,
          "piu' recenti" a sinistra, numeri al centro, "piu' vecchie" a destra. Righe e colonne sono esplicite.
          Nel DOM l'ordine e' sempre recenti, numeri, vecchie (quello di lettura, giusto da sm in su). Sul telefono
          i link stanno disegnati sotto i numeri: reading-flow fa seguire alla tabulazione l'ordine disegnato
          (nei browser che non lo conoscono resta quello del DOM, che ha comunque senso). */}
      <div className="grid grid-cols-2 gap-x-3 gap-y-4 [reading-flow:grid-rows] sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:gap-x-4">
        {piuRecenti && (
          <Link href={piuRecenti} rel="prev" className={`${LATO} justify-self-start row-start-2 col-start-1 sm:row-start-1`}>
            <Freccia verso="sinistra" />
            <span>{t.recenti}</span>
          </Link>
        )}
        <ol className="row-start-1 col-span-2 col-start-1 flex flex-wrap justify-center gap-1.5 sm:col-span-1 sm:col-start-2">
          {numeriPagina(corrente, totale).map((v, i) => (
            <li key={v === 'gap' ? `gap${i}` : v}>
              {v === 'gap' ? (
                <span aria-hidden="true" className="inline-flex items-center justify-center min-w-[24px] h-10 text-meta">…</span>
              ) : v === corrente ? (
                <span aria-current="page" aria-label={`${t.vai} ${v}`} className={`${CASELLA} border-ink bg-ink text-page`}>{v}</span>
              ) : (
                <Link href={hrefPagina(slug, v)} prefetch={false} aria-label={`${t.vai} ${v}`} className={`${CASELLA} border-line bg-card text-ink hover:border-ink hover:text-primary transition-colors`}>{v}</Link>
              )}
            </li>
          ))}
        </ol>
        {piuVecchie && (
          <Link href={piuVecchie} rel="next" className={`${LATO} justify-self-end text-right row-start-2 col-start-2 sm:row-start-1 sm:col-start-3`}>
            <span>{t.vecchie}</span>
            <Freccia verso="destra" />
          </Link>
        )}
      </div>
    </nav>
  )
}
