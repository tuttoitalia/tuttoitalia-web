import type { Evento } from '@/lib/eventi'
import { IcBiglietto, IcEsterno } from './Icone'
import { attrBiglietti } from '@/lib/biglietti-click'
import type { Lang } from '@/lib/i18n'
import { TE, nomeCitta } from '@/lib/eventi-i18n'

// Riquadro Biglietti della scheda. Su un evento concluso i bottoni mandano su pagine di
// rivendita morte: al loro posto la riga di chiusura. Lo stesso su una data annullata (scritta
// nel gestionale delle date dell'artista). Senza nessun dato utile non si mostra.
export default function BoxBiglietti({ e, dataLunga, annullato = false, lang = 'it' }: { e: Evento; dataLunga: string; annullato?: boolean; lang?: Lang }) {
  const t = TE[lang]
  if (annullato && !e.passato) {
    return (
      <p className="font-sans text-[15px] leading-6 text-corpo border-l-2 border-line pl-4 self-start">
        {t.dataAnnullata}
      </p>
    )
  }
  if (e.passato) {
    return (
      <p className="font-sans text-[15px] leading-6 text-corpo border-l-2 border-line pl-4 self-start">
        {t.svolto(dataLunga, nomeCitta(e.city, lang))}
      </p>
    )
  }
  const acquisto = !!e.ticketUrl && !e.soldOut
  const secondo = !!e.ticketUrl2 && !e.soldOut
  if (!acquisto && !secondo && !e.ticketInfo && !e.soldOut && !e.freeEntry && !e.price) return null

  const rel = 'noopener noreferrer nofollow'
  return (
    <section aria-labelledby="ev-biglietti-titolo" className="rounded-xl border border-line bg-card p-4 shadow-[0_1px_2px_rgba(0,0,0,.04)] self-start">
      <h2 id="ev-biglietti-titolo" className="flex items-center gap-2 font-cooper font-semibold text-[15px] leading-5 text-ink">
        <IcBiglietto size={18} className="text-meta" /> {t.biglietti}
      </h2>
      {e.soldOut && (
        <p className="mt-3 font-sans text-[15px] font-semibold text-ink">{t.soldOutTesto}</p>
      )}
      {!e.soldOut && e.lastTickets && (
        <p className="mt-3 font-sans text-[14px] font-semibold text-[#8a5a00] dark:text-[#f0b73c]">{t.ultimiDisponibili}</p>
      )}
      {e.price && <p className="mt-3 font-sans text-[15px] text-corpo">{t.prezzo} <strong className="text-ink">{e.price}</strong></p>}
      {e.freeEntry && !acquisto && !e.price && <p className="mt-3 font-sans text-[15px] font-semibold text-ink">{t.ingressoLibero}</p>}
      {(acquisto || secondo) && (
        <div className="mt-4 flex flex-col gap-2.5">
          {acquisto && (
            <a href={e.ticketUrl!} target="_blank" rel={rel} className="ev-btn" {...attrBiglietti(e.id, 1, 'box')}>
              {e.freeEntry ? t.maggioriInfo : t.acquista} <IcEsterno size={15} />
            </a>
          )}
          {secondo && (
            <a href={e.ticketUrl2!} target="_blank" rel={rel} className="ev-btn ev-btn-contorno" {...attrBiglietti(e.id, 2, 'box')}>
              {t.altraRivendita} <IcEsterno size={15} />
            </a>
          )}
        </div>
      )}
      {e.ticketInfo && <p className="mt-3 font-sans text-[14px] leading-5 text-corpo">{e.ticketInfo}</p>}
    </section>
  )
}
