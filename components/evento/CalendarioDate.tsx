import { Fragment } from 'react'
import Link from '@/components/Link'
import type { RigaTour } from '@/lib/artista-evento'
import { eventoBySlug } from '@/lib/eventi'
import type { Lang } from '@/lib/i18n'
import { TE, eventoPathL, dataTabellaEv, dataConGiornoEv, nomeCittaFiltro, nomePaese, oraEv } from '@/lib/eventi-i18n'
import { bandieraSrc } from '@/lib/bandiere'
import { tappa, slugTappa } from '@/lib/tappe'
import { artistiPathL } from '@/lib/eventi-i18n'
import { attrBiglietti } from '@/lib/biglietti-click'

// Tabella "Prossime date" dell'artista. Tutte le righe stanno nell'HTML statico, leggibili
// senza JavaScript. I filtri a chip (Tutte, Svizzera, Italia, Resto del mondo) sono radio
// nascosti piu' una regola CSS con :has() in globals.css: nessun componente client, funzionano
// anche prima dell'idratazione. Su telefono la tabella diventa un elenco di righe impilate.
type Zona = 'ch' | 'it' | 'mondo' | ''
const zonaDi = (r: RigaTour): Zona =>
  !r.paese ? '' : r.paese === 'Svizzera' ? 'ch' : r.italia ? 'it' : 'mondo'

const STATO: Partial<Record<RigaTour['stato'], { testo: 'soldOut' | 'annullato' | 'rimandato'; classe: string }>> = {
  // l'anello chiaro serve in tema scuro: il fondo "night" della pillola si confonde con quello della pagina
  sold_out: { testo: 'soldOut', classe: 'bg-night text-white ring-1 ring-white/25' },
  annullata: { testo: 'annullato', classe: 'bg-primary/10 text-primary' },
  rinviata: { testo: 'rimandato', classe: 'bg-[#f0b73c]/20 text-[#8a5a00] dark:text-[#f0b73c]' },
}
const pillola = 'inline-block rounded-full px-2.5 py-0.5 text-[12px] font-semibold uppercase tracking-wide whitespace-nowrap'

function Bandiera({ paese }: { paese: string }) {
  const src = bandieraSrc(paese)
  if (!src) return null
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" width={18} height={13} className="w-[18px] h-[13px] flex-none rounded-[2px] object-cover shadow-[0_0_0_1px_rgba(0,0,0,.12)]" />
}

export default function CalendarioDate({ nome, righe, aggiornato, sitoWeb, lang = 'it', artistaSlug }: {
  lang?: Lang
  /** artista del gestionale: le date senza scheda evento portano alla loro pagina (lib/tappe.ts) */
  artistaSlug?: string | null
  nome: string
  righe: RigaTour[]
  /** Data di generazione della pagina, gia' scritta ("9 ottobre 2026"). */
  aggiornato: string
  sitoWeb: string | null
}) {
  const t = TE[lang]
  const conta = { ch: 0, it: 0, mondo: 0 }
  for (const r of righe) { const z = zonaDi(r); if (z) conta[z]++ }
  const chip = [
    { id: 'tutte', etichetta: t.zTutte, n: righe.length, ok: true },
    { id: 'ch', etichetta: t.zSvizzera, n: conta.ch, ok: conta.ch > 0 },
    { id: 'it', etichetta: t.zItalia, n: conta.it, ok: conta.it > 0 },
    { id: 'mondo', etichetta: t.zMondo, n: conta.mondo, ok: conta.mondo > 0 },
  ].filter(c => c.ok)
  // Un filtro che non separa niente (tutte le date nello stesso gruppo) non serve.
  const serveFiltro = chip.length > 2 || (chip.length === 2 && chip[1].n < righe.length)

  return (
    <section id="date" aria-labelledby="ev-date-titolo" className="mt-14 scroll-mt-[calc(var(--hdr-h,80px)+16px)]">
      <div className="bordered-title"><h2 id="ev-date-titolo" className="bt-heading">{t.prossimeDate(nome)}</h2></div>

      <div className="ev-cal">
        {serveFiltro && (
          <div role="radiogroup" aria-label={t.filtraZona} className="flex flex-wrap gap-2 mb-5">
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
            <caption className="sr-only">{t.didascalia(nome)}</caption>
            <thead>
              <tr>
                <th scope="col">{t.colData}</th>
                <th scope="col">{t.colCitta}</th>
                <th scope="col">{t.colSala}</th>
                <th scope="col">{t.colPaese}</th>
                <th scope="col">{t.colBiglietti}</th>
              </tr>
            </thead>
            <tbody>
              {righe.map((r, i) => {
                const d = dataTabellaEv(r.data, lang)
                // anche in italiano: le date dei tour arrivano come le scrive l'artista ("Lisboa", "Paris")
                const nomeC = nomeCittaFiltro(r.citta, lang)
                const st = STATO[r.stato]
                // scheda evento del calendario, altrimenti la pagina della data del tour (24.10.2026)
                const pagina = r.corrente ? null : r.eventoSlug ? eventoPathL(r.eventoSlug, lang)
                  : artistaSlug && tappa(artistaSlug, slugTappa(r)) ? artistiPathL(lang, `/${artistaSlug}/${slugTappa(r)}`) : null
                const citta = pagina ? <Link href={pagina} className="ev-link-riga">{nomeC}</Link> : nomeC
                const quando = `${dataConGiornoEv(r.data, lang)}${oraEv(r.ora, lang)}`
                return (
                  <tr key={`${r.data}-${r.citta}-${i}`} data-z={zonaDi(r)}
                    className={`${r.corrente ? 'ev-corrente' : ''} ${r.stato === 'annullata' ? 'ev-annullata' : ''}`}
                    aria-current={r.corrente ? 'true' : undefined}>
                    <th scope="row" className="c-data">
                      <span className="c-data-g"><span className="text-meta font-normal uppercase text-[12px] tracking-wide mr-1.5">{d.sett}</span>{d.data}</span>
                      {r.ora && <span className="c-ora">{r.ora}</span>}
                      {r.corrente && <span className={`${pillola} ev-qui mt-1 md:mt-0 md:ml-2.5`}>{t.questaData}</span>}
                    </th>
                    <td className="c-citta">{citta}</td>
                    <td className="c-sala">{r.venue || ''}</td>
                    <td className="c-paese">{r.paese && <><Bandiera paese={r.paese} /><span>{nomePaese(r.paese, lang)}</span></>}</td>
                    <td className="c-bigl">
                      {st && <span className={`${pillola} ${st.classe}`}>{st.testo === 'soldOut' ? 'Sold out' : t[st.testo]}</span>}
                      {/* Dettagli: la scheda di quella data sul sito (non serve per la data della pagina) */}
                      {pagina && <Link href={pagina} className="ev-link-dettagli">{t.dettagli}</Link>}
                      {r.ticketUrl && r.stato !== 'annullata' && r.stato !== 'sold_out' && (
                        <a href={r.ticketUrl} target="_blank" rel="noopener noreferrer nofollow" {...attrBiglietti(r.eventoSlug ? eventoBySlug(r.eventoSlug)?.id : null, 1, 'date-tour')}
                          aria-label={t.bigliettiPer(nomeC, quando)} className="ev-link-biglietti">
                          {t.biglietti}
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
        {t.aggiornatoAl(aggiornato)}
        {sitoWeb && (
          <>{t.altreInfo}<a href={sitoWeb} target="_blank" rel="noopener noreferrer nofollow" className="ev-link">{t.sitoUfficiale(nome)}</a>.</>
        )}
      </p>
    </section>
  )
}
