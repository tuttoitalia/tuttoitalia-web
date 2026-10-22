import { eventiConArchivio, eventoUrl, type Evento } from '@/lib/eventi'
import type { BoxCtaDati, Lang } from '@/lib/content'

// Box riassuntivo nella colonna sinistra dell'articolo, sotto «Salva articolo»:
//  - evento: titolo, data, ora, luogo + bottone alla prevendita;
//  - prodotto/servizio: nome, breve testo, prezzo + bottone «Acquista».
// Si sceglie nel gestionale (web_articoli.box_cta). Per un evento collegato al
// calendario (evento_id) data, luogo, link prevendita e sold out arrivano dal
// calendario aggiornato; i campi del gestionale fanno da riserva/override.
// Un evento gia' passato non mostra il box (non c'e' piu' niente da comprare).

const T: Record<Lang, { evento: string; prodotto: string; prevendita: string; acquista: string; soldOut: string; dettagli: string; ore: string; date: string; biglietti: string }> = {
  it: { evento: 'L’evento', prodotto: 'Da non perdere', prevendita: 'Prevendita biglietti', acquista: 'Acquista', soldOut: 'Sold out', dettagli: 'Dettagli evento', ore: 'ore', date: 'Le date', biglietti: 'Biglietti' },
  de: { evento: 'Der Anlass', prodotto: 'Nicht verpassen', prevendita: 'Tickets kaufen', acquista: 'Jetzt kaufen', soldOut: 'Ausverkauft', dettagli: 'Zum Event', ore: '', date: 'Die Termine', biglietti: 'Tickets' },
  fr: { evento: 'L’événement', prodotto: 'À ne pas manquer', prevendita: 'Billetterie', acquista: 'Acheter', soldOut: 'Complet', dettagli: 'Détails de l’événement', ore: '', date: 'Les dates', biglietti: 'Billets' },
  en: { evento: 'The event', prodotto: 'Don’t miss it', prevendita: 'Buy tickets', acquista: 'Buy now', soldOut: 'Sold out', dettagli: 'Event details', ore: '', date: 'The dates', biglietti: 'Tickets' },
}
const LOCALE: Record<Lang, string> = { it: 'it-CH', de: 'de-CH', fr: 'fr-CH', en: 'en-GB' }

function dataLunga(iso: string, lang: Lang) {
  const d = new Date(iso + 'T12:00:00')
  if (isNaN(d.getTime())) return iso
  return d.toLocaleDateString(LOCALE[lang], { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })
}

export default function BoxCta({ box, lang }: { box: BoxCtaDati; lang: Lang }) {
  const t = T[lang] || T.it
  const ev = box.tipo === 'evento' && box.evento_id ? eventiConArchivio().find(e => e.id === box.evento_id) : undefined

  const titolo = box.titolo || ev?.title || null
  const data = box.data || ev?.date || null
  const ora = box.ora || ev?.time || null
  const luogo = box.luogo || [ev?.venue, ev?.city].filter(Boolean).join(', ') || null
  const prezzo = box.prezzo || ev?.price || null
  const url = box.url || ev?.ticketUrl || null
  const soldOut = !!ev?.soldOut

  if (box.tipo === 'evento') {
    const oggi = new Date().toISOString().slice(0, 10)
    if (ev?.passato || (data && data < oggi)) return null
  }
  if (!url && !ev) return null

  const etichetta = box.bottone || (box.tipo === 'evento' ? t.prevendita : t.acquista)

  return (
    <div className={`${ev?.mediaPartner ? 'w-fit' : 'w-[240px]'} shrink-0 rounded-xl border border-line bg-card p-4 font-sans`}>
      <div className={ev?.mediaPartner ? 'w-0 min-w-full' : undefined}>
      <div className="uppercase-cat !no-underline text-adlabel text-[11px]">{box.tipo === 'evento' ? t.evento : t.prodotto}</div>
      {titolo && <div className="font-cooper font-bold text-[17px] leading-[21px] text-ink mt-2">{titolo}</div>}

      {box.tipo === 'evento' && (data || luogo) && (
        <ul className="mt-3 space-y-2 text-[13px] leading-[18px] text-corpo">
          {data && (
            <li className="flex gap-2">
              <IcoCalendario />
              <span>{dataLunga(data, lang)}{ora ? <><br />{t.ore ? `${t.ore} ` : ''}{ora}</> : null}</span>
            </li>
          )}
          {luogo && (
            <li className="flex gap-2">
              <IcoLuogo />
              <span>{luogo}</span>
            </li>
          )}
        </ul>
      )}

      {box.testo && <p className="mt-2 text-[13px] leading-[18px] text-corpo">{box.testo}</p>}
      {prezzo && <div className="mt-2 text-[13px] font-semibold text-ink">{prezzo}</div>}

      {soldOut ? (
        <div className="mt-4 flex justify-center">
          <span className="inline-flex items-center justify-center rounded-full border border-line px-4 py-1.5 font-cooper font-semibold text-[12px] text-adlabel">
            {t.soldOut}
          </span>
        </div>
      ) : url && (
        <div className="mt-4 flex justify-center">
          <a href={url} target="_blank" rel="noopener sponsored"
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-center font-cooper font-semibold text-[12px] leading-4 text-white hover:opacity-90 transition-opacity">
            {box.tipo === 'evento' ? <IcoBiglietto /> : <IcoCarrello />}
            {etichetta}
          </a>
        </div>
      )}

      {ev && !ev.passato && (
        <a href={eventoUrl(ev.slug)} className="mt-2.5 block text-center text-[12px] text-meta hover:text-primary hover:underline underline-offset-2 transition-colors">
          {t.dettagli} →
        </a>
      )}
      </div>
      {ev?.mediaPartner && <TarghettaMP />}
    </div>
  )
}

// Piu' date dello stesso tour citate nell'articolo (box automatico, lib/box-auto.ts):
// una riga per data con il suo link ai biglietti.
export function BoxEventiMulti({ eventi, lang, titolo: titoloScelto }: { eventi: Evento[]; lang: Lang; titolo?: string | null }) {
  const t = T[lang] || T.it
  // titolo scelto nel gestionale (box con piu' date collegate), altrimenti il nome dell'evento
  const titolo = titoloScelto || eventi[0].title.split(/\s[-–:|]\s/)[0]
  const mp = eventi.some(e => e.mediaPartner)
  return (
    <div className={`${mp ? 'w-fit' : 'w-[240px]'} shrink-0 rounded-xl border border-line bg-card p-4 font-sans`}>
      <div className={mp ? 'w-0 min-w-full' : undefined}>
      <div className="uppercase-cat !no-underline text-adlabel text-[11px]">{t.date}</div>
      <div className="font-cooper font-bold text-[17px] leading-[21px] text-ink mt-2">{titolo}</div>
      <ul className="mt-3 divide-y divide-line">
        {eventi.map(e => (
          <li key={e.id} className="py-2.5 first:pt-0 last:pb-0">
            <div className="flex gap-2 text-[13px] leading-[18px] text-corpo">
              <IcoCalendario />
              <span>
                <span className="text-ink font-semibold">{dataLunga(e.date!, lang)}</span>
                <br />{[e.venue, e.city].filter(Boolean).join(', ')}
              </span>
            </div>
            {e.soldOut ? (
              <span className="mt-2 ml-[23px] inline-block rounded-full border border-line px-3 py-1 font-cooper font-semibold text-[12px] text-adlabel">{t.soldOut}</span>
            ) : e.ticketUrl ? (
              <a href={e.ticketUrl} target="_blank" rel="noopener sponsored"
                className="mt-2 ml-[23px] inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 font-cooper font-semibold text-[12px] text-white hover:opacity-90 transition-opacity">
                <IcoBiglietto />{t.biglietti}
              </a>
            ) : null}
            {/* la scheda della data c'e' sempre, anche sotto il bottone dei biglietti */}
            <a href={eventoUrl(e.slug)} className="mt-1.5 ml-[23px] block w-fit text-[12px] text-meta hover:text-primary hover:underline underline-offset-2 transition-colors">{t.dettagli} →</a>
          </li>
        ))}
      </ul>
      </div>
      {mp && <TarghettaMP />}
    </div>
  )
}

// Targhetta gialla in fondo al riquadro quando tuttoItalia e' Official Media Partner dell'evento
// (la stessa della locandina sulla scheda evento). Quando c'e' e' lei a dare la larghezza al box:
// il resto del contenuto sta in un div w-0 min-w-full e va a capo dentro quella misura.
function TarghettaMP() {
  return (
    <div className="mt-4 pt-4 border-t border-line flex justify-center">
      <span className="inline-block rounded-full bg-gradient-to-r from-[#f7c948] to-[#eba70f] px-4 py-1.5 text-[11.5px] font-extrabold uppercase tracking-[.08em] text-[#3d2a00] shadow-sm whitespace-nowrap">
        Official Media Partner
      </span>
    </div>
  )
}

const ico = { width: 15, height: 15, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true }
function IcoCalendario() {
  return <svg {...ico} className="flex-none mt-[2px] text-adlabel"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>
}
function IcoLuogo() {
  return <svg {...ico} className="flex-none mt-[2px] text-adlabel"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>
}
function IcoBiglietto() {
  return <svg {...ico} className="flex-none"><path d="M3 9a3 3 0 0 0 0 6v3a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-3a3 3 0 0 0 0-6V6a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1Z" /><path d="M13 5v2M13 17v2M13 11v2" /></svg>
}
function IcoCarrello() {
  return <svg {...ico} className="flex-none"><circle cx="8" cy="21" r="1" /><circle cx="19" cy="21" r="1" /><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" /></svg>
}
