import { Fragment } from 'react'
import Link from 'next/link'
import type { RigaTour } from '@/lib/artista-evento'
import { eventoPath } from '@/lib/eventi'
import { bandieraSrc } from '@/lib/bandiere'
import { dataTabella, dataConGiorno } from '@/lib/evento-vista'

// Tabella "Prossime date" dell'artista. Tutte le righe stanno nell'HTML statico, leggibili
// senza JavaScript. I filtri a chip (Tutte, Svizzera, Italia, Resto del mondo) sono radio
// nascosti piu' una regola CSS con :has() in globals.css: nessun componente client, funzionano
// anche prima dell'idratazione. Su telefono la tabella diventa un elenco di righe impilate.
type Zona = 'ch' | 'it' | 'mondo' | ''
const zonaDi = (r: RigaTour): Zona =>
  !r.paese ? '' : r.paese === 'Svizzera' ? 'ch' : r.italia ? 'it' : 'mondo'

const STATO: Partial<Record<RigaTour['stato'], { testo: string; classe: string }>> = {
  // l'anello chiaro serve in tema scuro: il fondo "night" della pillola si confonde con quello della pagina
  sold_out: { testo: 'Sold out', classe: 'bg-night text-white ring-1 ring-white/25' },
  annullata: { testo: 'Annullato', classe: 'bg-primary/10 text-primary' },
  rinviata: { testo: 'Rimandato', classe: 'bg-[#f0b73c]/20 text-[#8a5a00] dark:text-[#f0b73c]' },
}
const pillola = 'inline-block rounded-full px-2.5 py-0.5 text-[12px] font-semibold uppercase tracking-wide whitespace-nowrap'

function Bandiera({ paese }: { paese: string }) {
  const src = bandieraSrc(paese)
  if (!src) return null
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" width={18} height={13} className="w-[18px] h-[13px] flex-none rounded-[2px] object-cover shadow-[0_0_0_1px_rgba(0,0,0,.12)]" />
}

export default function CalendarioDate({ nome, righe, aggiornato, sitoWeb }: {
  nome: string
  righe: RigaTour[]
  /** Data di generazione della pagina, gia' scritta ("9 ottobre 2026"). */
  aggiornato: string
  sitoWeb: string | null
}) {
  const conta = { ch: 0, it: 0, mondo: 0 }
  for (const r of righe) { const z = zonaDi(r); if (z) conta[z]++ }
  const chip = [
    { id: 'tutte', etichetta: 'Tutte', n: righe.length, ok: true },
    { id: 'ch', etichetta: 'Svizzera', n: conta.ch, ok: conta.ch > 0 },
    { id: 'it', etichetta: 'Italia', n: conta.it, ok: conta.it > 0 },
    { id: 'mondo', etichetta: 'Resto del mondo', n: conta.mondo, ok: conta.mondo > 0 },
  ].filter(c => c.ok)
  // Un filtro che non separa niente (tutte le date nello stesso gruppo) non serve.
  const serveFiltro = chip.length > 2 || (chip.length === 2 && chip[1].n < righe.length)

  return (
    <section id="date" aria-labelledby="ev-date-titolo" className="mt-14 scroll-mt-[calc(var(--hdr-h,80px)+16px)]">
      <div className="bordered-title"><h2 id="ev-date-titolo" className="bt-heading">Prossime date di {nome}</h2></div>

      <div className="ev-cal">
        {serveFiltro && (
          <div role="radiogroup" aria-label="Filtra le date per area" className="flex flex-wrap gap-2 mb-5">
            {chip.map((c, i) => (
              <Fragment key={c.id}>
                <input type="radio" name="ev-zona" id={`ev-z-${c.id}`} className="ev-chip-input" defaultChecked={i === 0} />
                <label htmlFor={`ev-z-${c.id}`} className="ev-chip">
                  {c.etichetta} <span className="font-normal opacity-70">{c.n}</span>
                </label>
              </Fragment>
            ))}
          </div>
        )}

        <div className="ev-tabella-scroll">
          <table className="ev-tabella">
            <caption className="sr-only">Prossime date di {nome}: data, città, sala, paese e biglietti</caption>
            <thead>
              <tr>
                <th scope="col">Data</th>
                <th scope="col">Città</th>
                <th scope="col">Sala</th>
                <th scope="col">Paese</th>
                <th scope="col">Biglietti</th>
              </tr>
            </thead>
            <tbody>
              {righe.map((r, i) => {
                const d = dataTabella(r.data)
                const st = STATO[r.stato]
                const citta = r.eventoSlug && !r.corrente
                  ? <Link href={eventoPath(r.eventoSlug)} className="ev-link-riga">{r.citta}</Link>
                  : r.citta
                const quando = `${dataConGiorno(r.data)}${r.ora ? `, ore ${r.ora}` : ''}`
                return (
                  <tr key={`${r.data}-${r.citta}-${i}`} data-z={zonaDi(r)}
                    className={`${r.corrente ? 'ev-corrente' : ''} ${r.stato === 'annullata' ? 'ev-annullata' : ''}`}
                    aria-current={r.corrente ? 'true' : undefined}>
                    <th scope="row" className="c-data">
                      <span className="c-data-g"><span className="text-meta font-normal uppercase text-[12px] tracking-wide mr-1.5">{d.sett}</span>{d.data}</span>
                      {r.ora && <span className="c-ora">{r.ora}</span>}
                      {r.corrente && <span className={`${pillola} ev-qui mt-1 md:mt-0 md:ml-2.5`}>Questa data</span>}
                    </th>
                    <td className="c-citta">{citta}</td>
                    <td className="c-sala">{r.venue || ''}</td>
                    <td className="c-paese">{r.paese && <><Bandiera paese={r.paese} /><span>{r.paese}</span></>}</td>
                    <td className="c-bigl">
                      {st && <span className={`${pillola} ${st.classe}`}>{st.testo}</span>}
                      {r.ticketUrl && r.stato !== 'annullata' && r.stato !== 'sold_out' && (
                        <a href={r.ticketUrl} target="_blank" rel="noopener noreferrer nofollow"
                          aria-label={`Biglietti per ${r.citta}, ${quando}`} className="ev-link-biglietti">
                          Biglietti
                        </a>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <p className="mt-4 font-sans text-[13px] leading-5 text-meta">
        Elenco aggiornato al {aggiornato}.
        {sitoWeb && (
          <> Altre informazioni sul <a href={sitoWeb} target="_blank" rel="noopener noreferrer nofollow" className="ev-link">sito ufficiale di {nome}</a>.</>
        )}
      </p>
    </section>
  )
}
