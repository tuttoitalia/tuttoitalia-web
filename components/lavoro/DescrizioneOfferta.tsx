// Descrizione di un'offerta di lavoro: markdown semplice scritto dalle aziende (o dalla redazione).
// Righe «**Titolo:**» da sole = sottotitolo, righe «- » o «• » = elenco, il resto paragrafi;
// «**grassetto**» dentro il testo = <strong>. Tutto passa da React come testo: niente HTML grezzo.

export type BloccoDescr = { t: 'h'; v: string } | { t: 'p'; v: string } | { t: 'ul'; v: string[] }

const RE_TITOLO = /^\*\*\s*(.+?)\s*\*\*\s*:?$/      // **Mansioni principali:**  oppure  **Mansioni principali**:
const RE_VOCE = /^(?:[-•·]|\*(?!\*))\s+(.*)$/     // - voce   • voce   * voce

export function blocchiMarkdown(testo: string): BloccoDescr[] {
  const out: BloccoDescr[] = []
  let para: string[] = []
  let lista: string[] = []
  const chiudiPara = () => { if (para.length) { out.push({ t: 'p', v: para.join(' ') }); para = [] } }
  const chiudiLista = () => { if (lista.length) { out.push({ t: 'ul', v: lista }); lista = [] } }
  for (const grezza of (testo || '').replace(/\r\n?/g, '\n').split('\n')) {
    const r = grezza.trim()
    if (!r) { chiudiPara(); chiudiLista(); continue }
    const titolo = RE_TITOLO.exec(r)
    if (titolo && !titolo[1].includes('**')) {
      chiudiPara(); chiudiLista()
      const v = titolo[1].replace(/\s*:\s*$/, '').trim()
      if (v) out.push({ t: 'h', v })
      continue
    }
    const voce = RE_VOCE.exec(r)
    if (voce) { chiudiPara(); if (voce[1].trim()) lista.push(voce[1].trim()); continue }
    chiudiLista(); para.push(r)
  }
  chiudiPara(); chiudiLista()
  return out
}

/** Testo semplice senza asterischi (per il JSON-LD e per le anteprime). */
export const senzaAsterischi = (s: string) => s.replace(/\*\*(.+?)\*\*/g, '$1').replace(/\*\*/g, '')

/** «**grassetto**» dentro una riga diventa <strong>; gli asterischi spaiati spariscono. */
function Inline({ testo }: { testo: string }) {
  const pezzi = testo.split(/\*\*(.+?)\*\*/g)
  return (
    <>
      {pezzi.map((p, i) => {
        const pulito = p.replace(/\*\*/g, '')
        return i % 2 === 1 ? <strong key={i} className="font-bold text-ink">{pulito}</strong> : <span key={i}>{pulito}</span>
      })}
    </>
  )
}

export default function DescrizioneOfferta({ testo }: { testo: string }) {
  const blocchi = blocchiMarkdown(testo)
  if (!blocchi.length) return null
  return (
    <div className="font-sans text-[17px] leading-[1.6] text-corpo max-w-[68ch]">
      {blocchi.map((b, i) => {
        if (b.t === 'h') {
          return <h3 key={i} className="font-sans font-bold text-ink text-[15px] tracking-[.08em] uppercase mt-7 mb-3 first:mt-0">{b.v}</h3>
        }
        if (b.t === 'ul') {
          return (
            <ul key={i} className="grid gap-2.5 my-4 first:mt-0">
              {b.v.map((x, j) => (
                <li key={j} className="grid grid-cols-[26px_minmax(0,1fr)] gap-2.5">
                  <span aria-hidden className="mt-[3px] w-[22px] h-[22px] rounded-full flex items-center justify-center bg-[rgb(var(--ev-verde)/.12)] text-[rgb(var(--ev-verde))]">
                    <svg viewBox="0 0 24 24" className="w-[13px] h-[13px]" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
                  </span>
                  <span><Inline testo={x} /></span>
                </li>
              ))}
            </ul>
          )
        }
        return <p key={i} className="my-4 first:mt-0"><Inline testo={b.v} /></p>
      })}
    </div>
  )
}
