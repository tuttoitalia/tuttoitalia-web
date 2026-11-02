import '@/lib/primo-del-mese'
import Link from '@/components/Link'
import type { Evento } from '@/lib/eventi'
import { attrBiglietti } from '@/lib/biglietti-click'
import type { Lang } from '@/lib/i18n'
import { imgProps } from '@/lib/img'
import { stileFotoCentrata } from '@/lib/foto-focus'
import { bandieraSrc } from '@/lib/bandiere'
import { TE, LOCALE, eventoPathL, nomeCategoria, luogoEv } from '@/lib/eventi-i18n'

// «Altri eventi» in fondo alla scheda, nello stesso disegno dell'elenco di /eventi (stile B,
// 20.10.2026): giorno in grande, locandina verticale, rubrica in rosso, titolo marcato, luogo con
// bandiera, Biglietti e Dettagli. Media Partner con bordo e bottone dorati. Due per riga su schermo largo.
const D: Record<Lang, { dettagli: string; biglietti: string }> = {
  it: { dettagli: 'Dettagli', biglietti: 'Biglietti' },
  de: { dettagli: 'Details', biglietti: 'Tickets' },
  fr: { dettagli: 'Détails', biglietti: 'Billets' },
  en: { dettagli: 'Details', biglietti: 'Tickets' },
}

const Stella = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="m12 2.5 2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z" /></svg>
)

function Riga({ e, lang }: { e: Evento; lang: Lang }) {
  const t = TE[lang]
  const x = D[lang]
  const href = eventoPathL(e.slug, lang)
  const gold = e.mediaPartner
  const d = e.date ? new Date(e.date + 'T12:00:00Z') : null
  const fmt = (o: Intl.DateTimeFormatOptions) => (d ? d.toLocaleDateString(LOCALE[lang], { timeZone: 'UTC', ...o }) : '')
  const mese = fmt({ month: 'short' }).replace('.', '')
  const sett = fmt({ weekday: 'short' }).replace('.', '')
  const anno = e.date && e.date.slice(0, 4) !== new Date().toISOString().slice(0, 4) ? e.date.slice(0, 4) : ''
  const bandiera = bandieraSrc(e.country)
  const vendita = !!e.ticketUrl && !e.soldOut
  const btn = 'inline-flex items-center justify-center h-[42px] px-5 rounded-full font-sans font-bold text-[14px] whitespace-nowrap transition-colors'
  // Dettagli sopra, Biglietti sotto (Cirano, 20.10.2026). Bianchi col bordo nero; oro solo il
  // bottone Biglietti dei Media Partner.
  const bottoni = (
    <>
      <Link href={href} className={`${btn} border-[1.5px] border-ink bg-page text-ink hover:bg-ink hover:text-[rgb(var(--bg))]`}>
        {x.dettagli}
      </Link>
      {vendita && (
        <a href={e.ticketUrl!} target="_blank" rel="noopener noreferrer nofollow" {...attrBiglietti(e.id, 1, 'altri-eventi')}
          className={`${btn} ${gold ? 'bg-gradient-to-br from-[#e9b93c] to-[#c98f0e] text-[#2b1d00] hover:brightness-95' : 'border-[1.5px] border-ink bg-page text-ink hover:bg-ink hover:text-[rgb(var(--bg))]'}`}>
          {x.biglietti}
        </a>
      )}
    </>
  )

  return (
    <article data-evento-id={e.id} className={`relative grid grid-cols-[58px_78px_minmax(0,1fr)] sm:grid-cols-[72px_92px_minmax(0,1fr)_auto] gap-3 sm:gap-4 items-center rounded-[18px] border p-3 sm:p-3.5 sm:pr-4 transition-colors ${
      gold ? 'border-[#e2c46b] bg-gradient-to-r from-[#fffaf0] to-card to-40% hover:border-[#b8860b] dark:border-[#a37f12] dark:from-[#24211a]' : 'border-line bg-card hover:border-ink'}`}>
      <div className="text-center border-r border-line pr-2 sm:pr-3">
        <b className="block font-sans font-extrabold text-ink text-[30px] sm:text-[36px] leading-none tracking-[-.04em]">{d ? d.getUTCDate() : ''}</b>
        <span className="block font-sans font-bold text-[11px] tracking-[.12em] uppercase text-[#c8102e] dark:text-primary mt-1">{mese}{anno && <span className="block tracking-[.08em]">{anno}</span>}</span>
        <small className="block font-sans text-[12px] text-meta mt-0.5">{sett}{e.time ? ` · ${e.time.slice(0, 5)}` : ''}</small>
      </div>
      <Link href={href} tabIndex={-1} aria-hidden className="group relative block rounded-[12px] overflow-hidden bg-line aspect-[4/5]">
        {e.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img {...imgProps(e.image, '96px', [160, 240, 320])} alt="" loading="lazy" style={stileFotoCentrata(e.focus, 0.8)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <span className="w-full h-full bg-night flex items-center justify-center px-2 font-sans font-bold text-white/85 text-[12px] text-center leading-tight">{e.title}</span>
        )}
      </Link>
      <div className="min-w-0">
        {gold
          ? <p className="font-sans font-bold text-[11px] tracking-[.1em] uppercase text-[#8a6400] dark:text-[#e6b422] inline-flex items-center gap-1"><Stella /> Official Media Partner</p>
          : e.category && <p className="font-sans font-bold text-[11px] tracking-[.1em] uppercase text-[#c8102e] dark:text-primary">{nomeCategoria(e.category, lang)}</p>}
        <h3 className="font-sans font-extrabold text-ink text-[17px] sm:text-[19px] leading-[1.15] tracking-[-.02em] mt-1">
          <Link href={href} className="hover:text-[#0a7343] transition-colors">{e.title}</Link>
        </h3>
        <p className="font-sans text-corpo text-[13.5px] sm:text-[14px] mt-1.5 flex items-center gap-1.5 flex-wrap">
          {bandiera && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={bandiera} alt="" width={18} height={13} className="w-[18px] h-[13px] rounded-[2px] object-cover flex-none" />
          )}
          <span>{[e.venue, luogoEv(e.city, e.country, lang)].filter(Boolean).join(' · ')}</span>
        </p>
        {(e.soldOut || e.lastTickets || e.nuovo) && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {e.soldOut && <span className="font-sans font-bold text-[10.5px] tracking-[.08em] uppercase px-2 py-1 rounded-md bg-night text-white">Sold out</span>}
            {!e.soldOut && e.lastTickets && <span className="font-sans font-bold text-[10.5px] tracking-[.08em] uppercase px-2 py-1 rounded-md bg-[#fdecef] text-[#c8102e]">{t.ultimiBiglietti}</span>}
            {e.nuovo && <span className="font-sans font-bold text-[10.5px] tracking-[.08em] uppercase px-2 py-1 rounded-md bg-[#e6f4ec] text-[#0a7343]">{t.novita}</span>}
          </div>
        )}
        <div className="flex sm:hidden flex-wrap items-center gap-2 mt-2.5">{bottoni}</div>
      </div>
      <div className="hidden sm:flex flex-col items-stretch gap-2">{bottoni}</div>
    </article>
  )
}

export default function AltriEventi({ eventi, lang }: { eventi: Evento[]; lang: Lang }) {
  return (
    <div className="grid xl:grid-cols-2 gap-3 sm:gap-4">
      {eventi.map(e => <Riga key={e.id} e={e} lang={lang} />)}
    </div>
  )
}
