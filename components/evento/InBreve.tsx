import Link from 'next/link'
import type { Evento } from '@/lib/eventi'
import type { Lang } from '@/lib/i18n'
import { bandieraSrc } from '@/lib/bandiere'
import { dataConGiornoEv, nomeCitta, nomePaese, nomeCategoria } from '@/lib/eventi-i18n'
import { IcCalendario, IcOrologio, IcPin, IcTag, IcBiglietto } from './Icone'
import { TS } from './testi-scheda'

// «In breve»: le informazioni pratiche in tessere, due per riga su telefono (come le app delle
// biglietterie). Ogni tessera compare solo se il dato c'e': niente caselle vuote o inventate.
type Tessera = { chiave: string; icona: React.ReactNode; etichetta: string; valore: React.ReactNode; sotto?: React.ReactNode; tinta?: string; larga?: boolean }

export default function InBreve({ e, lang, annullata, rimandata, cittaHref, categoriaHref }: {
  e: Evento
  lang: Lang
  annullata: boolean
  rimandata: boolean
  cittaHref: string | null
  categoriaHref: string | null
}) {
  const s = TS[lang]
  const citta = nomeCitta(e.city, lang)
  const paese = nomePaese(e.country, lang)
  const bandiera = bandieraSrc(e.country)

  const stato = e.passato ? s.nonInVendita
    : annullata ? s.annullato
    : rimandata ? s.rimandato
    : e.soldOut ? s.soldOut
    : e.lastTickets ? s.ultimi
    : e.freeEntry && !e.ticketUrl ? s.libero
    : e.ticketUrl ? s.inVendita
    : null
  const tintaStato = e.passato || annullata || e.soldOut ? 'text-[#c8102e] dark:text-[#ff8a9a]'
    : e.lastTickets || rimandata ? 'text-[#8a5a00] dark:text-[#f0b73c]'
    : 'text-[#0a7343] dark:text-[rgb(var(--ev-verde))]'

  const tessere: Tessera[] = []
  if (e.date) tessere.push({ chiave: 'data', icona: <IcCalendario size={19} />, etichetta: s.data, valore: <span className="first-letter:uppercase inline-block">{dataConGiornoEv(e.date, lang)}</span>, larga: true })
  if (e.doors) tessere.push({ chiave: 'porte', icona: <IcOrologio size={19} />, etichetta: s.porte, valore: e.doors })
  if (e.time) tessere.push({ chiave: 'inizio', icona: <IcOrologio size={19} />, etichetta: s.inizio, valore: e.time })
  if (e.venue) tessere.push({ chiave: 'sala', icona: <IcPin size={19} />, etichetta: s.sala, valore: <a href="#luogo" className="hover:underline underline-offset-2">{e.venue}</a>, sotto: e.address, larga: true })
  if (citta) tessere.push({
    chiave: 'citta', icona: <IcPin size={19} />, etichetta: s.citta, larga: !!paese,
    valore: (
      <span className="inline-flex items-center gap-2">
        {bandiera && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={bandiera} alt="" width={20} height={15} className="w-5 h-[15px] flex-none rounded-[2px] object-cover shadow-[0_0_0_1px_rgba(0,0,0,.12)]" />
        )}
        {cittaHref ? <Link href={cittaHref} className="underline decoration-line underline-offset-[3px] hover:decoration-current">{citta}</Link> : citta}
      </span>
    ),
    sotto: paese || undefined,
  })
  if (e.price) tessere.push({ chiave: 'prezzo', icona: <IcBiglietto size={19} />, etichetta: s.prezzo, valore: e.price })
  if (stato) tessere.push({ chiave: 'stato', icona: <IcBiglietto size={19} />, etichetta: s.disponibilita, valore: <span className={tintaStato}>{stato}</span> })
  if (e.category) tessere.push({
    chiave: 'cat', icona: <IcTag size={19} />, etichetta: s.categoria, tinta: 'ev-cerchio-blu',
    valore: categoriaHref
      ? <Link href={categoriaHref} className="underline decoration-line underline-offset-[3px] hover:decoration-current">{nomeCategoria(e.category, lang)}</Link>
      : nomeCategoria(e.category, lang),
  })
  if (!tessere.length) return null

  return (
    <section aria-labelledby="ev-breve-titolo" className="mt-6">
      <h2 id="ev-breve-titolo" className="sr-only">{s.inBreve}</h2>
      <dl className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3">
        {tessere.map(x => (
          <div key={x.chiave} className={`min-w-0 rounded-2xl border border-line bg-card p-3.5 sm:p-4 ${x.larga ? 'col-span-2 md:col-span-1' : ''}`}>
            <dt className="flex items-center gap-2 font-sans font-bold text-[12px] tracking-[.08em] uppercase text-meta">
              <span className={`ev-cerchio !w-8 !h-8 ${x.tinta || ''}`} aria-hidden>{x.icona}</span>
              {x.etichetta}
            </dt>
            <dd className="mt-2.5 font-sans font-extrabold text-[17px] leading-[22px] text-ink tracking-[-.01em] [overflow-wrap:anywhere]">
              {x.valore}
              {x.sotto && <span className="block mt-0.5 font-sans font-normal text-[14px] leading-5 text-corpo tracking-normal">{x.sotto}</span>}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
