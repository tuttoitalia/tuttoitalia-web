import type { Evento } from '@/lib/eventi'
import type { Lang } from '@/lib/i18n'
import { TE, nomeCitta } from '@/lib/eventi-i18n'
import { IcBiglietto, IcEsterno } from './Icone'
import { TS } from './testi-scheda'
import { attrBiglietti } from '@/lib/biglietti-click'
import { RigaDataEvento } from './InBreve'
import { HOME_HREF } from '@/lib/i18n'
import { TB } from '@/lib/biglietti-bacheca-testi'

// Sezione «Biglietti» del corpo della scheda: stato della vendita, prezzo, biglietterie
// (ufficiale e seconda rivendita), note del gestionale, consiglio sui canali ufficiali.
// Evento concluso o data annullata: la frase di chiusura, nessun link a rivendite morte.
export default function SezioneBiglietti({ e, lang, annullata, dataLunga, children }: {
  e: Evento
  lang: Lang
  annullata: boolean
  dataLunga: string
  /** in fondo al riquadro (avviso per le nuove date dell'artista) */
  children?: React.ReactNode
}) {
  const t = TE[lang]
  const s = TS[lang]
  const rel = 'noopener noreferrer nofollow'
  const chiuso = e.passato || annullata
  const acquisto = !chiuso && !!e.ticketUrl && !e.soldOut
  const secondo = !chiuso && !!e.ticketUrl2 && !e.soldOut
  const oro = e.mediaPartner

  return (
    <section id="biglietti" aria-labelledby="ev-bigl-titolo" className="scroll-mt-[calc(var(--hdr-h,64px)+76px)]">
      <h2 id="ev-bigl-titolo" className="font-sans font-extrabold text-ink text-[24px] sm:text-[28px] tracking-[-.025em]">{s.bigliettiTitolo}</h2>
      <div className={`mt-4 rounded-2xl p-5 sm:p-6 ${oro ? 'border-2 border-[#e6b422] bg-[#fffdf2] dark:border-[#a37f12] dark:bg-[#24211a]' : 'border border-line bg-card'}`}>
        {chiuso ? (
          <p className="font-sans text-[16px] leading-[26px] text-corpo">{annullata && !e.passato ? t.dataAnnullata : t.svolto(dataLunga, nomeCitta(e.city, lang))}</p>
        ) : (
          <>
            {/* «In vendita» in cima; sul telefono sotto vengono data, apertura porte e inizio
                Ordine scelto da Cirano il 24.10.2026; la data si vede anche su computer. */}
            <div className="flex flex-wrap items-start justify-between gap-4">
              {/* icona centrata in altezza sulla scritta «In vendita» (e sulle righe sotto, se ci sono) */}
              <div className="flex items-center gap-3">
                <span className="ev-cerchio" aria-hidden><IcBiglietto /></span>
                <div>
                  <p className="font-sans font-extrabold text-[18px] leading-6 text-ink">
                    {e.soldOut ? s.soldOut : e.lastTickets ? s.ultimi : e.freeEntry && !e.ticketUrl ? s.libero : e.ticketUrl ? s.inVendita : s.bigliettiTitolo}
                  </p>
                  {e.price && <p className="font-sans text-[15px] leading-[22px] text-corpo">{s.prezzo} <strong className="text-ink">{e.price}</strong></p>}
                  {e.soldOut && <p className="font-sans text-[15px] leading-[22px] text-corpo">{t.soldOutTesto}</p>}
                </div>
              </div>
            </div>
            <RigaDataEvento e={e} lang={lang} className="mt-5" />
            {(acquisto || secondo) && (
              <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                {acquisto && (
                  <a href={e.ticketUrl!} target="_blank" rel={rel} {...attrBiglietti(e.id, 1, 'sezione')}
                    className={`flex items-center justify-center gap-2 h-[52px] px-5 rounded-full font-sans font-extrabold text-[16px] transition ${oro ? 'bg-gradient-to-br from-[#f7d774] to-[#d9a520] text-[#2b1d00] hover:brightness-105' : 'bg-[#0a7343] text-white hover:bg-[#085c36]'}`}>
                    {e.freeEntry ? t.maggioriInfo : t.acquista} <IcEsterno size={16} />
                  </a>
                )}
                {secondo && (
                  <a href={e.ticketUrl2!} target="_blank" rel={rel} {...attrBiglietti(e.id, 2, 'sezione')}
                    className="flex items-center justify-center gap-2 h-[52px] px-5 rounded-full border-[1.5px] border-ink text-ink font-sans font-bold text-[16px] hover:bg-ink hover:text-[rgb(var(--bg))] transition-colors">
                    {t.altraRivendita} <IcEsterno size={16} />
                  </a>
                )}
              </div>
            )}
            {e.ticketInfo && <p className="mt-4 font-sans text-[15px] leading-[23px] text-corpo">{e.ticketInfo}</p>}
            {(acquisto || secondo) && (
              <p className="mt-4 pt-4 border-t border-line font-sans text-[14px] leading-[21px] text-corpo">{s.consiglio}</p>
            )}
            {/* bacheca dei lettori per cedere o cercare biglietti (09.11.2026): niente gratis, niente annullati */}
            {!e.freeEntry && (
              <a href={`${HOME_HREF[lang]}biglietti?evento=${e.slug}`}
                className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 rounded-xl border border-line px-4 py-3 hover:border-primary group">
                <span className="font-sans text-[14px] leading-[21px] text-corpo">
                  <strong className="text-ink">{TB[lang].box.titolo}</strong> {TB[lang].box.testo}
                </span>
                <span className="font-sans font-bold text-[14px] text-primary whitespace-nowrap group-hover:underline">{TB[lang].box.bottone} →</span>
              </a>
            )}
          </>
        )}
        {children}
      </div>
    </section>
  )
}
