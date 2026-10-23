import Link from 'next/link'
import type { Evento } from '@/lib/eventi'
import type { Lang } from '@/lib/i18n'
import { bandieraSrc } from '@/lib/bandiere'
import { dataConGiornoEv, nomeCitta, nomePaese, nomeCategoria } from '@/lib/eventi-i18n'
import { IcCalendario, IcOrologio, IcPin, IcTag, IcBiglietto } from './Icone'
import { TS } from './testi-scheda'

// «In breve»: le informazioni pratiche in tessere, due per riga su telefono (come le app delle
// biglietterie). Ogni tessera compare solo se il dato c'e': niente caselle vuote o inventate.
const MAPPA: Record<Lang, string> = { it: 'Mappa', de: 'Karte', fr: 'Carte', en: 'Map' }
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

  // Telefono (Cirano, 23.10.2026, proposta A «Scheda unica»): le stesse informazioni in una sola
  // scheda a righe, circa un terzo dell'altezza delle tessere. Da md in su restano le tessere.
  const loc = { it: 'it-CH', de: 'de-CH', fr: 'fr-CH', en: 'en-GB' }[lang]
  const giorno = e.date ? new Date(`${e.date}T12:00:00Z`) : null
  const mese = giorno ? giorno.toLocaleDateString(loc, { month: 'short', timeZone: 'UTC' }).replace('.', '').toUpperCase() : ''
  const cat = tessere.find(x => x.chiave === 'cat')
  const pillola = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-sans text-[13px] font-semibold'
  const scheda = (
    <div className="md:hidden rounded-[18px] border border-line bg-card overflow-hidden divide-y divide-line">
      {(e.date || e.doors || e.time) && (
        <div className="flex gap-3.5 p-4">
          {giorno && (
            <div className="flex-none w-14 rounded-xl overflow-hidden border border-line text-center" aria-hidden>
              <div className="bg-[rgb(var(--ev-verde))] text-white text-[11px] font-extrabold tracking-[.08em] py-[3px]">{mese}</div>
              <div className="font-sans text-[24px] leading-[30px] font-extrabold text-ink tracking-[-.02em]">{giorno.getUTCDate()}</div>
              <div className="font-sans text-[11px] font-semibold text-corpo pb-1">{giorno.getUTCFullYear()}</div>
            </div>
          )}
          <div className="min-w-0 flex flex-col justify-center gap-2">
            {e.date && <div className="font-sans font-extrabold text-[17px] leading-[22px] text-ink tracking-[-.01em] first-letter:uppercase">{dataConGiornoEv(e.date, lang)}</div>}
            {(e.doors || e.time) && (
              <div className="flex flex-wrap gap-1.5">
                {e.doors && <span className={`${pillola} bg-ink/[.05] text-ink`}><IcOrologio size={14} />{s.porte} {e.doors}</span>}
                {e.time && <span className={`${pillola} font-bold bg-[rgb(var(--ev-verde)/.12)] text-[#0a5c36] dark:text-[rgb(var(--ev-verde))]`}><IcOrologio size={14} />{s.inizio} {e.time}</span>}
              </div>
            )}
          </div>
        </div>
      )}
      {(e.venue || citta) && (
        <div className="flex items-center gap-3.5 px-4 py-3.5">
          <span className="ev-cerchio !w-10 !h-10" aria-hidden><IcPin size={19} /></span>
          <div className="flex-1 min-w-0 font-sans">
            {e.venue && <a href="#luogo" className="block font-extrabold text-[17px] leading-[22px] text-ink tracking-[-.01em] hover:underline underline-offset-2 [overflow-wrap:anywhere]">{e.venue}</a>}
            {e.address && <span className="block text-[14px] leading-5 text-corpo">{e.address}</span>}
            {citta && (
              <span className="mt-0.5 inline-flex items-center gap-1.5 text-[14px] font-semibold text-ink">
                {bandiera && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={bandiera} alt="" width={18} height={13} className="w-[18px] h-[13px] flex-none rounded-[2px] object-cover shadow-[0_0_0_1px_rgba(0,0,0,.12)]" />
                )}
                {cittaHref ? <Link href={cittaHref} className="underline decoration-line underline-offset-[3px] hover:decoration-current">{citta}</Link> : citta}
                {paese && <span className="font-normal text-corpo">, {paese}</span>}
              </span>
            )}
          </div>
          {e.venue && (
            <a href="#luogo" className="flex-none inline-flex items-center gap-0.5 font-sans text-[13px] font-bold text-[#0a7343] dark:text-[rgb(var(--ev-verde))]">
              {MAPPA[lang]}<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden><path d="M9 6l6 6-6 6" /></svg>
            </a>
          )}
        </div>
      )}
      {(stato || e.price || cat) && (
        <dl className="grid grid-cols-2 divide-x divide-line">
          {[
            e.price ? { k: 'prezzo', t: s.prezzo, v: <>{e.price}</> } : null,
            stato ? { k: 'stato', t: s.disponibilita, v: <span className={`inline-flex items-center gap-2 ${tintaStato}`}><span className="w-2 h-2 rounded-full bg-current" aria-hidden />{stato}</span> } : null,
            cat ? { k: 'cat', t: s.categoria, v: cat.valore } : null,
          ].filter(Boolean).map(x => (
            <div key={x!.k} className="min-w-0 px-4 py-3.5 [&:nth-child(3)]:col-span-2 [&:nth-child(3)]:border-t [&:nth-child(3)]:border-line [&:nth-child(3)]:!border-l-0">
              <dt className="font-sans font-bold text-[11px] tracking-[.08em] uppercase text-meta">{x!.t}</dt>
              <dd className="mt-1 font-sans font-extrabold text-[16px] leading-[21px] text-ink [overflow-wrap:anywhere]">{x!.v}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  )

  return (
    <section aria-labelledby="ev-breve-titolo" className="mt-6">
      <h2 id="ev-breve-titolo" className="sr-only">{s.inBreve}</h2>
      {scheda}
      <dl className="hidden md:grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3">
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
