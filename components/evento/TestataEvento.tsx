import type { Evento } from '@/lib/eventi'
import type { FotoScheda } from '@/lib/evento-vista'
import type { Lang } from '@/lib/i18n'
import { TE, dataConGiornoEv, oraEv, nomeCitta, nomeCategoria } from '@/lib/eventi-i18n'
import FotoTesta from './FotoTesta'
import AzioniEvento from './AzioniEvento'
import ContoAllaRovescia from './ContoAllaRovescia'
import { IcEsterno } from './Icone'
import { attrBiglietti } from '@/lib/biglietti-click'
import { TS } from './testi-scheda'

// Testata della scheda evento nella linea premium di /eventi (ottobre 2026): foto grande,
// pannello scuro con categoria, titolo, data e luogo, il bottone dei biglietti ben in vista
// (oro per i Media Partner, verde per gli altri), calendario e condivisione.
// Su telefono tutto in colonna, bottoni alti almeno 44 px.

const Stella = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="m12 2.5 2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z" /></svg>
)

export default function TestataEvento({ e, foto, lang, annullata, rimandata, url, dataLunga }: {
  e: Evento
  foto: FotoScheda
  lang: Lang
  annullata: boolean
  rimandata: boolean
  url: string
  dataLunga: string
}) {
  const t = TE[lang]
  const s = TS[lang]
  const citta = nomeCitta(e.city, lang)
  const quando = e.date ? dataConGiornoEv(e.date, lang) + oraEv(e.time, lang) : ''
  const dove = [e.venue, citta].filter(Boolean).join(' · ')
  const vendibile = !e.passato && !annullata && !e.soldOut && !!e.ticketUrl
  const secondo = !e.passato && !annullata && !e.soldOut && !!e.ticketUrl2
  const rel = 'noopener noreferrer nofollow'
  const oro = e.mediaPartner
  const pill = 'font-sans font-extrabold text-[11.5px] tracking-[.1em] uppercase px-2.5 py-1.5 rounded-full'
  // Nessuna foto e nessuna locandina: niente riquadro con la data in grande (22.10.2026,
  // ripeteva quella sotto il titolo). In alto solo i badge, poi categoria e titolo.
  const senzaFoto = !foto.header && !foto.poster
  const badge = (oro || (!e.passato && !annullata && !!e.date)) && (
    <>
      {oro && <span className={`${pill} inline-flex items-center gap-1.5 bg-gradient-to-br from-[#f7d774] to-[#d9a520] text-[#3d2a00]`}><Stella /> Official Media Partner</span>}
      {!e.passato && !annullata && e.date && <ContoAllaRovescia data={e.date} lang={lang} />}
    </>
  )

  return (
    // niente overflow-hidden sul riquadro: tagliava le tendine di «Aggiungi al calendario» e
    // «Condividi» (20.10.2026). Gli angoli arrotondati in alto li fa il contenitore della foto.
    <section aria-labelledby="ev-titolo" className={`relative rounded-[22px] bg-night text-white ${oro ? 'ring-2 ring-[#e6b422]' : ''}`}>
      {senzaFoto ? (
        badge ? <div className="flex flex-wrap items-center gap-2 px-4 pt-4">{badge}</div> : null
      ) : (
        <div className="relative overflow-hidden rounded-t-[22px]">
          <FotoTesta titolo={e.title} data={e.date} citta={e.city} foto={foto} lang={lang} />
          {/* sfumatura verso il pannello scuro: la foto e il testo diventano un blocco solo */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-night to-transparent" aria-hidden />
          {badge && <div className="absolute left-4 top-4 right-4 flex flex-wrap items-center gap-2">{badge}</div>}
        </div>
      )}

      <div className={`relative px-5 pb-6 sm:px-8 sm:pb-8 lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-10 lg:items-end ${senzaFoto ? (badge ? 'pt-7 sm:pt-8' : 'pt-6 sm:pt-8') : 'pt-1'}`}>
        <div className="min-w-0">
          {e.category && (
            <p className="font-sans font-bold text-[12px] tracking-[.14em] uppercase text-[#f2c14e]">{nomeCategoria(e.category, lang)}</p>
          )}
          <h1 id="ev-titolo" className="mt-1.5 font-sans font-black text-white text-[34px] leading-[1.04] sm:text-[48px] tracking-[-.035em] [overflow-wrap:anywhere]">
            {e.title}
          </h1>
          {quando && <p className="mt-3 font-sans font-bold text-[17px] sm:text-[19px] leading-6 text-white first-letter:uppercase">{quando}</p>}
          {dove && <p className="mt-1 font-sans text-[16px] leading-6 text-white/85">{dove}</p>}

          {/* stati: chi arriva da una ricerca capisce subito se l'evento c'e' ancora */}
          <div className="mt-4 flex flex-wrap gap-2 empty:hidden">
            {e.passato && <span className={`${pill} bg-white text-night`}>{t.concluso}</span>}
            {annullata && <span className={`${pill} bg-[#c8102e] text-white`}>{t.annullato}</span>}
            {rimandata && <span className={`${pill} bg-[#f0b73c] text-[#2b1d00]`}>{t.rimandato}</span>}
            {!e.passato && !annullata && e.soldOut && <span className={`${pill} bg-white text-night`}>Sold out</span>}
            {!e.passato && !annullata && e.lastTickets && !e.soldOut && <span className={`${pill} bg-[#fdecef] text-[#c8102e]`}>{t.ultimiBiglietti}</span>}
            {e.freeEntry && <span className={`${pill} bg-[#e6f4ec] text-[#0a7343]`}>{t.ingressoLibero}</span>}
            {e.nuovo && !e.passato && <span className={`${pill} bg-white/15 text-white`}>{t.novita}</span>}
          </div>

          {!e.passato && !annullata && (
            <div className="mt-5">
              <AzioniEvento lang={lang} titolo={e.title} url={url} data={e.date} ora={e.time}
                luogo={[e.venue, e.address, citta].filter(Boolean).join(', ')}
                dettagli={[quando, dove].filter(Boolean).join(' · ')} />
            </div>
          )}
        </div>

        {/* bottone dei biglietti: sotto il titolo su telefono, a destra su schermo largo */}
        <div id="ev-cta" className="mt-6 lg:mt-0">
          {vendibile && (
            <a href={e.ticketUrl!} target="_blank" rel={rel} {...attrBiglietti(e.id, 1, 'testata')}
              className={`flex w-full items-center justify-center gap-2 h-[54px] px-6 rounded-full font-sans font-extrabold text-[17px] transition ${oro ? 'bg-gradient-to-br from-[#f7d774] to-[#d9a520] text-[#2b1d00] hover:brightness-105' : 'bg-[#0a7343] text-white hover:bg-[#085c36]'}`}>
              {e.freeEntry ? t.maggioriInfo : t.acquista} <IcEsterno size={17} />
            </a>
          )}
          {secondo && (
            <a href={e.ticketUrl2!} target="_blank" rel={rel} {...attrBiglietti(e.id, 2, 'testata')}
              className="mt-2.5 flex w-full items-center justify-center gap-2 h-[48px] px-6 rounded-full border border-white/40 text-white font-sans font-bold text-[15px] hover:bg-white/10">
              {t.altraRivendita} <IcEsterno size={15} />
            </a>
          )}
          {!e.passato && !annullata && e.soldOut && (
            <p className="flex w-full items-center justify-center min-h-[54px] px-5 py-2 rounded-full bg-white/10 text-center font-sans font-bold text-[15px] leading-5 text-white/85">{t.soldOutTesto}</p>
          )}
          {e.price && !e.passato && !annullata && (
            <p className="mt-3 text-center font-sans text-[15px] text-white/85">{s.prezzo} <strong className="text-white">{e.price}</strong></p>
          )}
          {(e.passato || annullata) && (
            <p className="font-sans text-[15px] leading-6 text-white/85 border-l-2 border-white/30 pl-4">
              {annullata ? t.dataAnnullata : t.svolto(dataLunga, citta)}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
