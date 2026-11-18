import { nomeCitta } from '@/lib/eventi-i18n'
import '@/lib/primo-del-mese'
import { eventiConArchivio, eventoUrl, type Evento } from '@/lib/eventi'
import type { BoxCtaDati, Lang } from '@/lib/content'
import { attrBiglietti } from '@/lib/biglietti-click'

// Box riassuntivo nella colonna sinistra dell'articolo, sotto «Salva articolo»:
//  - evento: titolo, data, ora, luogo + bottone alla prevendita;
//  - prodotto/servizio: nome, breve testo, prezzo + bottone «Acquista».
// Si sceglie nel gestionale (web_articoli.box_cta). Per un evento collegato al
// calendario (evento_id) data, luogo, link prevendita e sold out arrivano dal
// calendario aggiornato; i campi del gestionale fanno da riserva/override.
// Un evento gia' passato non mostra il box (non c'e' piu' niente da comprare).

const T: Record<Lang, { evento: string; prodotto: string; prevendita: string; acquista: string; soldOut: string; dettagli: string; ore: string; date: string; biglietti: string }> = {
  it: { evento: 'La data', prodotto: 'Da non perdere', prevendita: 'Prevendita biglietti', acquista: 'Acquista', soldOut: 'Sold out', dettagli: 'Dettagli evento', ore: 'ore', date: 'Le date', biglietti: 'Biglietti' },
  de: { evento: 'In der Agenda', prodotto: 'Nicht verpassen', prevendita: 'Tickets kaufen', acquista: 'Jetzt kaufen', soldOut: 'Ausverkauft', dettagli: 'Zum Event', ore: '', date: 'Die Termine', biglietti: 'Tickets' },
  fr: { evento: 'La date', prodotto: 'À ne pas manquer', prevendita: 'Billetterie', acquista: 'Acheter', soldOut: 'Complet', dettagli: 'Détails de l’événement', ore: '', date: 'Les dates', biglietti: 'Billets' },
  en: { evento: 'The date', prodotto: 'Don’t miss it', prevendita: 'Buy tickets', acquista: 'Buy now', soldOut: 'Sold out', dettagli: 'Event details', ore: '', date: 'The dates', biglietti: 'Tickets' },
}
const LOCALE: Record<Lang, string> = { it: 'it-CH', de: 'de-CH', fr: 'fr-CH', en: 'en-GB' }

// «Biglietti» (Cirano, 03.11.2026): niente piu' «Dettagli evento», il bottone apre la scheda
// dell'evento sul sito, dove c'e' la prevendita. Solo se la data non ha una scheda si va dritti
// alla prevendita (e solo li' si conta il clic: sulla scheda lo conta il suo bottone).
function vaiA(scheda: string | null, prevendita?: string | null, evento?: string): Record<string, string> {
  if (scheda) return { href: scheda }
  return { href: prevendita || '#', target: '_blank', rel: 'noopener sponsored', ...attrBiglietti(evento && evento !== 'box' ? evento : null, 1, 'articolo') }
}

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
  const luogo = box.luogo || [ev?.venue, nomeCitta(ev?.city, lang)].filter(Boolean).join(', ') || null
  const prezzo = box.prezzo || ev?.price || null
  const url = box.url || ev?.ticketUrl || null
  const soldOut = !!ev?.soldOut

  if (box.tipo === 'evento') {
    const oggi = new Date().toISOString().slice(0, 10)
    if (ev?.passato || (data && data < oggi)) return null
  }
  if (!url && !ev) return null

  // il bottone porta alla scheda dell'evento, dove ci sono i biglietti (Cirano, 03.11.2026)
  const scheda = ev && !ev.passato && ev.slug ? eventoUrl(ev.slug) : null
  const etichetta = box.bottone || (box.tipo === 'evento' ? t.prevendita : t.acquista)

  // Telefono: anche la data singola come biglietto strappato, come i box con più date
  // (Cirano, 28.10.2026, articolo Brignano). Sul computer resta il riquadro qui sotto.
  const mobile = box.tipo === 'evento' && data
    ? { id: ev?.id || 'box', slug: ev?.slug || '', date: data, time: ora, city: ev ? ev.city : luogo, venue: ev ? ev.venue : null, ticketUrl: url, soldOut } as unknown as Evento
    : null

  return (
    <>
    {mobile && <BigliettiMobile eventi={[mobile]} lang={lang} titolo={titolo || ''} mp={!!ev?.mediaPartner} etichetta={t.evento} />}
    {/* Telefono e tablet, senza data (prodotto, servizio): card larga con la fascia rossa a sinistra
        (Cirano, 06.11.2026, simulazione «Autore e azioni» versione 1) */}
    {!mobile && (
      <div className="lg:hidden flex w-full overflow-hidden rounded-[18px] border border-line bg-card font-sans">
        <div className="flex w-[84px] flex-none items-center justify-center bg-primary text-white">
          {box.tipo === 'evento'
            ? <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z" /><path d="M13 6v2M13 11v2M13 16v2" /></svg>
            : <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><circle cx="9" cy="20" r="1.4" /><circle cx="18" cy="20" r="1.4" /><path d="M2 3h3l2.6 12.4a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.5L21 8H6" /></svg>}
        </div>
        <div className="min-w-0 flex-1 px-3.5 py-3">
          <div className="text-[10.5px] font-extrabold uppercase tracking-[.14em] text-primary">{box.tipo === 'evento' ? t.evento : t.prodotto}</div>
          {titolo && <div className="mt-1 font-cooper text-[17px] font-bold leading-[1.2] text-ink">{titolo}</div>}
          {box.testo && <p className="mt-0.5 text-[13.5px] leading-snug text-corpo">{box.testo}</p>}
          <div className="mt-2.5 flex items-center justify-between gap-2">
            {prezzo ? <span className="text-[15px] font-extrabold text-ink">{prezzo}</span> : <span />}
            {soldOut ? (
              <span className="rounded-xl border border-line px-3 py-1.5 text-[13px] font-semibold text-adlabel">{t.soldOut}</span>
            ) : (scheda || url) && (
              <a {...vaiA(scheda, url)} className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-[13.5px] font-bold text-white hover:opacity-90">
                {box.tipo === 'evento' ? <IcoBiglietto /> : <IcoCarrello />}{etichetta}
              </a>
            )}
          </div>
        </div>
      </div>
    )}
    <div className={`hidden lg:block ${ev?.mediaPartner ? 'w-fit' : 'w-[240px]'} shrink-0 rounded-xl border border-line bg-card p-4 font-sans`}>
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
      ) : (scheda || url) && (
        <div className="mt-4 flex justify-center">
          <a {...vaiA(scheda, url)}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-center font-cooper font-semibold text-[12px] leading-4 text-white hover:opacity-90 transition-opacity">
            {box.tipo === 'evento' ? <IcoBiglietto /> : <IcoCarrello />}
            {etichetta}
          </a>
        </div>
      )}

      </div>
      {ev?.mediaPartner && <TarghettaMP />}
    </div>
    </>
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
    <>
    <BigliettiMobile eventi={eventi} lang={lang} titolo={titolo} mp={mp} />
    <div className={`hidden lg:block ${mp ? 'w-fit' : 'w-[240px]'} shrink-0 rounded-xl border border-line bg-card p-4 font-sans`}>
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
                <br />{[e.venue, nomeCitta(e.city, lang)].filter(Boolean).join(', ')}
              </span>
            </div>
            {e.soldOut ? (
              <span className="mt-2 ml-[23px] inline-block rounded-full border border-line px-3 py-1 font-cooper font-semibold text-[12px] text-adlabel">{t.soldOut}</span>
            ) : e.slug || e.ticketUrl ? (
              <a {...vaiA(e.slug ? eventoUrl(e.slug) : null, e.ticketUrl, e.id)}
                className="mt-2 ml-[23px] inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 font-cooper font-semibold text-[12px] text-white hover:opacity-90 transition-opacity">
                <IcoBiglietto />{t.biglietti}
              </a>
            ) : null}
          </li>
        ))}
      </ul>
      </div>
      {mp && <TarghettaMP />}
    </div>
    </>
  )
}

// Telefono: le date come biglietti strappati (variante B della simulazione «Date nell'articolo,
// varianti mobile», scelta da Cirano il 27.10.2026). A sinistra la data, oltre la linea
// tratteggiata città e sala (porta alla scheda evento), il cerchio rosso apre la prevendita.
const SUGG: Record<Lang, string> = {
  it: 'Tocca una data per i dettagli, il cerchio rosso per i biglietti.',
  de: 'Tippen Sie auf ein Datum für Details, auf den roten Kreis für Tickets.',
  fr: 'Touchez une date pour les détails, le cercle rouge pour les billets.',
  en: 'Tap a date for details, the red circle for tickets.',
}
function parti(iso: string, lang: Lang) {
  const d = new Date(iso + 'T12:00:00')
  if (isNaN(d.getTime())) return { gs: '', g: iso, m: '', a: '' }
  const loc = LOCALE[lang]
  const pulito = (x: string) => x.replace(/\.$/, '')
  return {
    gs: pulito(d.toLocaleDateString(loc, { weekday: 'short' })),
    g: String(d.getDate()),
    m: pulito(d.toLocaleDateString(loc, { month: 'short' })),
    a: String(d.getFullYear()),
  }
}
function BigliettiMobile({ eventi, lang, titolo, mp, etichetta }: { eventi: Evento[]; lang: Lang; titolo: string; mp: boolean; etichetta?: string }) {
  const t = T[lang] || T.it
  return (
    <div className="lg:hidden w-full font-sans">
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-bold text-[11px] tracking-[.12em] uppercase text-primary">{etichetta || t.date}</span>
        {mp && <span className="font-extrabold text-[10px] tracking-[.08em] uppercase text-[#a17a12]">Official Media Partner</span>}
      </div>
      <div className="font-cooper font-bold text-[22px] leading-[1.15] text-ink mt-1">{titolo}</div>
      <ul className="mt-3.5 space-y-2.5">
        {eventi.map(e => {
          const d = parti(e.date!, lang)
          return (
            <li key={e.id} className="relative flex items-stretch rounded-[14px] bg-[rgb(var(--ink)/0.05)]">
              <div className="flex-none w-[74px] py-2.5 flex flex-col items-center justify-center border-r-2 border-dashed border-[rgb(var(--ink)/0.18)]">
                <span className="text-[10.5px] font-bold tracking-[.08em] uppercase text-primary">{d.gs}</span>
                <span className="font-cooper font-bold text-[30px] leading-none text-ink">{d.g}</span>
                <span className="text-[11px] font-semibold uppercase text-meta">{d.m}</span>
              </div>
              {/* le tacche del biglietto */}
              <span aria-hidden className="absolute left-[66px] -top-2 w-4 h-4 rounded-full bg-[rgb(var(--bg))]" />
              <span aria-hidden className="absolute left-[66px] -bottom-2 w-4 h-4 rounded-full bg-[rgb(var(--bg))]" />
              {(() => {
                const ora = e.time ? `${t.ore ? `${t.ore} ` : ''}${String(e.time).slice(0, 5)}` : null
                const dentro = <>
                  <span className="block font-bold text-[15.5px] leading-tight text-ink group-hover:text-primary">{nomeCitta(e.city, lang) || e.venue}</span>
                  <span className="block text-[13px] text-meta truncate">{[e.city ? e.venue : null, ora, d.a].filter(Boolean).join(' · ')}</span>
                </>
                const cls = 'flex-1 min-w-0 py-3 pl-3.5 pr-2 flex flex-col justify-center group'
                return e.slug ? <a href={eventoUrl(e.slug)} className={cls}>{dentro}</a> : <div className={cls}>{dentro}</div>
              })()}
              <div className="flex-none flex items-center pr-3">
                {e.soldOut ? (
                  <span className="rounded-full border border-line px-2.5 py-1 font-cooper font-semibold text-[11px] text-adlabel">{t.soldOut}</span>
                ) : e.slug || e.ticketUrl ? (
                  <a {...vaiA(e.slug ? eventoUrl(e.slug) : null, e.ticketUrl, e.id)} aria-label={`${t.biglietti}: ${nomeCitta(e.city, lang) || e.venue || ''} ${dataLunga(e.date!, lang)}`}
                    className="w-11 h-11 rounded-full bg-primary text-white flex items-center justify-center hover:opacity-90 transition-opacity">
                    <IcoBiglietto grande />
                  </a>
                ) : null}
              </div>
            </li>
          )
        })}
      </ul>
      {eventi.some(e => e.ticketUrl && !e.soldOut && !e.slug) && <p className="mt-2.5 text-[12.5px] text-meta">{SUGG[lang] || SUGG.it}</p>}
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
function IcoBiglietto({ grande = false }: { grande?: boolean }) {
  return <svg {...ico} {...(grande ? { width: 19, height: 19 } : {})} className="flex-none"><path d="M3 9a3 3 0 0 0 0 6v3a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-3a3 3 0 0 0 0-6V6a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1Z" /><path d="M13 5v2M13 17v2M13 11v2" /></svg>
}
function IcoCarrello() {
  return <svg {...ico} className="flex-none"><circle cx="8" cy="21" r="1" /><circle cx="19" cy="21" r="1" /><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" /></svg>
}
