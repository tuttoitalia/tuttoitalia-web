import type { Metadata } from 'next'
import Link from '@/components/Link'
import { tuttiEventi, eventoUrl, eventiArchivio, eventoInLingua, EVENTI_BASE } from '@/lib/eventi'
import { tuttiHub, hubPath, titoloHub, eventiDelHub, type HubTipo } from '@/lib/eventi-hub'
import type { Lang } from '@/lib/i18n'
import { TE, OG_LOCALE, alternatesEventi, eventiPathL, eventiUrlL, eventoUrlL, nomeCitta, dataEv, artistiPathL } from '@/lib/eventi-i18n'
import { elencoArtisti, type VoceArtista } from '@/lib/artista-evento'
import { TA } from '@/components/artisti/testi-artisti'
import EventiCalendario from '@/components/EventiCalendario'
import FaqSezione from '@/components/FaqSezione'
import { CorpoArchivio } from '@/components/eventi/ArchivioEventi'

const ARCHIVIO: Record<Lang, string> = { it: 'Archivio', de: 'Archiv', fr: 'Archives', en: 'Archive' }
import type { Evento } from '@/lib/eventi'

// Calendario degli eventi, una pagina per lingua: /eventi, /de/eventi, /fr/eventi, /en/eventi.

const META: Record<Lang, { title: string; desc: string; og: string; keywords: string[] }> = {
  it: {
    title: 'Eventi italiani in Svizzera: concerti, spettacoli e feste',
    desc: 'Il calendario degli eventi italiani in Svizzera: concerti, opera, teatro, festival e feste delle associazioni. Date, luoghi e biglietti, sempre aggiornati.',
    og: 'Eventi italiani in Svizzera',
    keywords: ['eventi italiani in Svizzera', 'concerti italiani Svizzera', 'calendario eventi italiani', 'spettacoli italiani Svizzera', 'biglietti eventi', 'comunità italiana Svizzera'],
  },
  de: {
    title: 'Italienische Events in der Schweiz: Konzerte, Shows und Feste',
    desc: 'Der Kalender der italienischen Events in der Schweiz: Konzerte, Oper, Theater, Festivals und Feste der Vereine. Daten, Orte und Tickets, immer aktuell.',
    og: 'Italienische Events in der Schweiz',
    keywords: ['italienische Events Schweiz', 'italienische Konzerte Schweiz', 'Eventkalender italienisch', 'italienische Shows Schweiz', 'Tickets', 'italienische Gemeinschaft Schweiz'],
  },
  fr: {
    title: 'Événements italiens en Suisse : concerts, spectacles et fêtes',
    desc: 'Le calendrier des événements italiens en Suisse : concerts, opéra, théâtre, festivals et fêtes des associations. Dates, lieux et billets, toujours à jour.',
    og: 'Événements italiens en Suisse',
    keywords: ['événements italiens en Suisse', 'concerts italiens Suisse', 'calendrier événements italiens', 'spectacles italiens Suisse', 'billets', 'communauté italienne Suisse'],
  },
  en: {
    title: 'Italian events in Switzerland: concerts, shows and celebrations',
    desc: 'The calendar of Italian events in Switzerland: concerts, opera, theatre, festivals and community celebrations. Dates, venues and tickets, always up to date.',
    og: 'Italian events in Switzerland',
    keywords: ['Italian events in Switzerland', 'Italian concerts Switzerland', 'Italian events calendar', 'Italian shows Switzerland', 'tickets', 'Italian community Switzerland'],
  },
}

// La ricerca con cui il pubblico svizzero trova Tuttoitalia e' "concerti italiani in
// svizzera 2026 / 2027" (Search Console, ottobre 2026): titolo, h1 e apertura la usano,
// con gli anni calcolati alla build (a gennaio diventa "2027 e 2028").
const ANNO = Number(new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' }).slice(0, 4))
const C: Record<Lang, {
  titolo: string; desc: string; h1: string; h1Mondo: string; sotto: (n: number, prossimo: string) => string; prossimi: string; perCitta: string
  faqTitolo: string; qAnno: string; rAnno: (n: number, elenco: string) => string; qCitta: (c: string) => string; rCitta: (elenco: string) => string; qBiglietti: string; rBiglietti: string
}> = {
  it: {
    titolo: `Concerti italiani in Svizzera ${ANNO} e ${ANNO + 1}: date e biglietti`,
    desc: `Tutti i concerti italiani in Svizzera nel ${ANNO} e nel ${ANNO + 1}: date, sale e biglietti a Zurigo, Basilea, Berna, Ginevra e Lugano. Più opera, teatro e feste.`,
    h1: `Eventi italiani ${ANNO}/${String(ANNO + 1).slice(2)}`, // titolo sulla pagina (Cirano, 28.10.2026); il titolo per Google resta sui concerti
    h1Mondo: `Concerti italiani nel mondo ${ANNO} e ${ANNO + 1}`,
    sotto: (n, p) => `${n} concerti italiani in calendario in Svizzera. Il prossimo: ${p}. Qui sotto anche spettacoli, opera e feste.`,
    prossimi: 'I prossimi concerti italiani in Svizzera', perCitta: 'Concerti per città',
    faqTitolo: 'Domande frequenti sui concerti', qAnno: `Quali concerti italiani ci sono in Svizzera nel ${ANNO}?`,
    rAnno: (n, e) => `In calendario ci sono ${n} concerti italiani in Svizzera. I prossimi: ${e}.`,
    qCitta: c => `Quali concerti italiani ci sono a ${c}?`, rCitta: e => `In programma: ${e}.`,
    qBiglietti: 'Dove si comprano i biglietti?', rBiglietti: 'Ogni scheda concerto ha il link diretto alla biglietteria ufficiale, con il prezzo quando lo conosciamo.',
  },
  de: {
    titolo: `Italienische Konzerte in der Schweiz ${ANNO} und ${ANNO + 1}: Daten und Tickets`,
    desc: `Alle italienischen Konzerte in der Schweiz ${ANNO} und ${ANNO + 1}: Daten, Hallen und Tickets in Zürich, Basel, Bern, Genf und Lugano. Dazu Oper, Theater und Feste.`,
    h1: `Italienische Events ${ANNO}/${String(ANNO + 1).slice(2)}`,
    h1Mondo: `Italienische Konzerte weltweit ${ANNO} und ${ANNO + 1}`,
    sotto: (n, p) => `${n} italienische Konzerte in der Schweiz im Kalender. Das nächste: ${p}. Weiter unten auch Shows, Oper und Feste.`,
    prossimi: 'Die nächsten italienischen Konzerte in der Schweiz', perCitta: 'Konzerte nach Stadt',
    faqTitolo: 'Häufige Fragen zu den Konzerten', qAnno: `Welche italienischen Konzerte gibt es ${ANNO} in der Schweiz?`,
    rAnno: (n, e) => `Im Kalender stehen ${n} italienische Konzerte in der Schweiz. Die nächsten: ${e}.`,
    qCitta: c => `Welche italienischen Konzerte gibt es in ${c}?`, rCitta: e => `Auf dem Programm: ${e}.`,
    qBiglietti: 'Wo kauft man die Tickets?', rBiglietti: 'Jede Konzertseite verlinkt direkt den offiziellen Ticketverkauf, mit dem Preis, wenn wir ihn kennen.',
  },
  fr: {
    titolo: `Concerts italiens en Suisse ${ANNO} et ${ANNO + 1} : dates et billets`,
    desc: `Tous les concerts italiens en Suisse en ${ANNO} et ${ANNO + 1} : dates, salles et billets à Zurich, Bâle, Berne, Genève et Lugano. Et aussi opéra, théâtre et fêtes.`,
    h1: `Événements italiens ${ANNO}/${String(ANNO + 1).slice(2)}`,
    h1Mondo: `Concerts italiens dans le monde ${ANNO} et ${ANNO + 1}`,
    sotto: (n, p) => `${n} concerts italiens en Suisse au calendrier. Le prochain : ${p}. Plus bas, aussi les spectacles, l’opéra et les fêtes.`,
    prossimi: 'Les prochains concerts italiens en Suisse', perCitta: 'Concerts par ville',
    faqTitolo: 'Questions fréquentes sur les concerts', qAnno: `Quels concerts italiens y a-t-il en Suisse en ${ANNO} ?`,
    rAnno: (n, e) => `Le calendrier compte ${n} concerts italiens en Suisse. Les prochains : ${e}.`,
    qCitta: c => `Quels concerts italiens y a-t-il à ${c} ?`, rCitta: e => `Au programme : ${e}.`,
    qBiglietti: 'Où acheter les billets ?', rBiglietti: 'Chaque page de concert renvoie directement à la billetterie officielle, avec le prix quand nous le connaissons.',
  },
  en: {
    titolo: `Italian concerts in Switzerland ${ANNO} and ${ANNO + 1}: dates and tickets`,
    desc: `All Italian concerts in Switzerland in ${ANNO} and ${ANNO + 1}: dates, venues and tickets in Zurich, Basel, Bern, Geneva and Lugano. Plus opera, theatre and celebrations.`,
    h1: `Italian events ${ANNO}/${String(ANNO + 1).slice(2)}`,
    h1Mondo: `Italian concerts worldwide ${ANNO} and ${ANNO + 1}`,
    sotto: (n, p) => `${n} Italian concerts in Switzerland on the calendar. Next up: ${p}. Shows, opera and celebrations further down.`,
    prossimi: 'Upcoming Italian concerts in Switzerland', perCitta: 'Concerts by city',
    faqTitolo: 'Frequently asked questions about the concerts', qAnno: `Which Italian concerts are there in Switzerland in ${ANNO}?`,
    rAnno: (n, e) => `There are ${n} Italian concerts in Switzerland on the calendar. The next ones: ${e}.`,
    qCitta: c => `Which Italian concerts are there in ${c}?`, rCitta: e => `On the programme: ${e}.`,
    qBiglietti: 'Where can I buy tickets?', rBiglietti: 'Every concert page links directly to the official ticket office, with the price when we know it.',
  },
}

// Concerti in Svizzera, in ordine di data. Senza categoria = quasi sempre tour di cantanti
// arrivati dalle biglietterie (vedi lib/eventi): contano come concerti.
function concertiSvizzera(eventi: Evento[]): Evento[] {
  return eventi
    .filter(e => e.country === 'Svizzera' && (e.category === 'Concerto' || !e.category))
    .sort((a, b) => (a.date || '').localeCompare(b.date || ''))
}
// citta' e date nella lingua della pagina (Basilea -> Basel / Bâle / Basel)
const dove = (e: Evento, lang: Lang) => [e.venue, nomeCitta(e.city, lang)].filter(Boolean).join(', ')
const descrivi = (e: Evento, lang: Lang) => `${e.title} (${[dataEv(e.date, lang), dove(e, lang)].filter(Boolean).join(', ')})`

export function metadataCalendario(lang: Lang = 'it'): Metadata {
  const conc = concertiSvizzera(tuttiEventi())
  const m = conc.length ? { ...META[lang], title: C[lang].titolo, desc: C[lang].desc } : META[lang]
  return {
    title: m.title,
    description: m.desc,
    keywords: m.keywords,
    alternates: alternatesEventi(lang),
    robots: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
    openGraph: {
      title: m.og, description: m.desc,
      url: eventiUrlL(lang), type: 'website', siteName: 'tuttoItalia.ch', locale: OG_LOCALE[lang],
      images: [`${EVENTI_BASE}/eventi-svizzera.jpg`],
    },
    twitter: { card: 'summary_large_image', title: m.og, description: m.desc, images: [`${EVENTI_BASE}/eventi-svizzera.jpg`] },
  }
}

export default function CalendarioEventi({ lang = 'it' }: { lang?: Lang }) {
  const eventi = tuttiEventi().map(e => eventoInLingua(e, lang))
  const c = C[lang]
  // momento della ricostruzione (gli eventi si esportano li'): «Calendario aggiornato al ...»
  const ora = new Date()
  const aggiornato = {
    data: ora.toLocaleDateString('de-CH', { timeZone: 'Europe/Zurich', day: '2-digit', month: '2-digit', year: 'numeric' }),
    ora: ora.toLocaleTimeString('de-CH', { timeZone: 'Europe/Zurich', hour: '2-digit', minute: '2-digit' }),
  }
  const conc = concertiSvizzera(eventi)
  const m = conc.length ? { ...META[lang], title: c.titolo, desc: c.desc } : META[lang]
  const urlEvento = (e: Evento) => (lang === 'it' ? eventoUrl(e.slug) : eventoUrlL(e.slug, lang))
  // citta' svizzere con concerti in programma (gli hub per citta' esistono gia')
  const citta = tuttiHub('citta')
    .map(h => ({ h, n: eventiDelHub(h).filter(e => e.country === 'Svizzera' && (e.category === 'Concerto' || !e.category)).length }))
    .filter(x => x.n > 0).sort((a, b) => b.n - a.n)
  const cittaTop = citta[0]
  const concTop = cittaTop ? conc.filter(e => e.city === cittaTop.h.nome) : []
  const faq = conc.length ? [
    { d: c.qAnno, r: c.rAnno(conc.length, conc.slice(0, 5).map(e => descrivi(e, lang)).join('; ')) },
    ...(cittaTop && concTop.length ? [{ d: c.qCitta(nomeCitta(cittaTop.h.nome, lang)), r: c.rCitta(concTop.slice(0, 5).map(e => descrivi(e, lang)).join('; ')) }] : []),
    { d: c.qBiglietti, r: c.rBiglietti },
  ] : []

  const jsonld = [
    {
      '@context': 'https://schema.org', '@type': 'CollectionPage',
      name: m.title, description: m.desc, url: eventiUrlL(lang), inLanguage: lang,
      isPartOf: { '@type': 'WebSite', '@id': 'https://www.tuttoitalia.ch/#website', name: 'tuttoItalia.ch', url: 'https://www.tuttoitalia.ch/' },
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'tuttoItalia.ch', item: 'https://www.tuttoitalia.ch/' },
        { '@type': 'ListItem', position: 2, name: m.og, item: eventiUrlL(lang) },
      ],
    },
    {
      '@context': 'https://schema.org', '@type': 'ItemList', name: m.title,
      itemListElement: eventi.slice(0, 100).map((e, i) => ({
        '@type': 'ListItem', position: i + 1, url: lang === 'it' ? eventoUrl(e.slug) : eventoUrlL(e.slug, lang), name: e.title,
      })),
    },
  ]

  return (
    <div className="eventi-sistema">
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonld).replace(/</g, '\\u003c') }} />
      <EventiCalendario eventi={eventi} lang={lang} aggiornato={aggiornato}
        sottotitolo="" {...(conc.length ? { h1: c.h1, h1Mondo: c.h1Mondo } : {})} />
      {/* Subito dopo «Non perdere il prossimo concerto»: tutto l'archivio, come /eventi/archivio (Cirano, 21.10.2026) */}
      <section aria-labelledby="titolo-archivio" className="mt-16">
        <div className="container-tt">
          <h2 id="titolo-archivio" className="font-sans font-black text-ink text-[44px] sm:text-[72px] leading-[.95] tracking-[-.04em]">{ARCHIVIO[lang]}</h2>
        </div>
        <CorpoArchivio lang={lang} titoloAnno="h3" />
      </section>
      {conc.length > 0 && (
        // HTML statico: i filtri del calendario sono JavaScript, questa lista la leggono anche i motori
        <section className="container-tt mt-14">
          <div className="bordered-title"><h2 className="bt-heading">{c.prossimi}</h2></div>
          <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-3 max-w-[960px]">
            {conc.slice(0, 12).map(e => (
              <li key={e.id} className="font-sans text-[16px] leading-[24px]">
                <a href={urlEvento(e)} className="font-semibold text-ink hover:text-[#0a7343] underline-offset-2 hover:underline">{e.title}</a>
                <span className="text-corpo"> · {[dataEv(e.date, lang), dove(e, lang)].filter(Boolean).join(' · ')}</span>
              </li>
            ))}
          </ul>
          {citta.length > 0 && (
            <div className="mt-6">
              <h3 className="font-sans font-semibold text-[15px] text-ink mb-2">{c.perCitta}</h3>
              <div className="flex flex-wrap gap-2">
                {citta.map(({ h, n }) => (
                  <Link key={h.slug} href={hubPath(h, lang)}
                    className="font-sans text-[14px] border border-line rounded-full px-4 py-2 text-ink hover:border-[#0a7343] hover:text-[#0a7343] transition-colors">
                    {nomeCitta(h.nome, lang)}<span className="text-corpo ml-1.5">{n}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      )}
      {faq.length >= 2 && <div className="container-tt"><FaqSezione faq={faq} titolo={c.faqTitolo} className="mt-12" /></div>}
      <IndiceHub lang={lang} />
    </div>
  )
}

// I filtri del calendario vivono nel JavaScript del componente client: comodi per
// chi legge, invisibili per chi indicizza. Questo indice è HTML normale, statico:
// è la strada che porta i motori (e i lettori senza JS) alle pagine per città,
// categoria e paese.
function IndiceHub({ lang }: { lang: Lang }) {
  const t = TE[lang]
  const SEZIONI: { tipo: HubTipo; titolo: string }[] = [
    { tipo: 'citta', titolo: t.perCitta },
    { tipo: 'categoria', titolo: t.perCategoria },
    { tipo: 'paese', titolo: t.perPaese },
  ]
  const sezioni = SEZIONI
    .map(s => ({ ...s, hubs: tuttiHub(s.tipo).filter(h => eventiDelHub(h).length > 0) }))
    .filter(s => s.hubs.length > 0)
  const archivio = eventiArchivio()
  let artisti: VoceArtista[] = []
  try { artisti = elencoArtisti() } catch { artisti = [] }
  if (!sezioni.length && !archivio.length && !artisti.length) return null
  const ta = TA[lang]

  return (
    <div className="container-tt mt-14 mb-10">
      {artisti.length > 0 && (
        // pagine /artisti/<slug>: tutte le date dell'artista, anche senza eventi qui
        <section className="mb-10">
          <div className="bordered-title"><h2 className="bt-heading">{ta.artisti}</h2></div>
          <div className="flex flex-wrap gap-2">
            <Link href={artistiPathL(lang)}
              className="font-sans text-[14px] font-semibold border border-ink rounded-full px-4 py-2 text-ink hover:border-[#0a7343] hover:text-[#0a7343] transition-colors">
              {ta.tuttiGliArtisti}<span className="text-corpo/60 ml-1.5">{artisti.length}</span>
            </Link>
            {artisti.map(v => (
              <Link key={v.slug} href={artistiPathL(lang, `/${v.slug}`)}
                className="font-sans text-[14px] border border-line rounded-full px-4 py-2 text-ink hover:border-[#0a7343] hover:text-[#0a7343] transition-colors">
                {v.nome}{v.date > 0 && <span className="text-corpo/60 ml-1.5">{v.date}</span>}
              </Link>
            ))}
          </div>
        </section>
      )}
      {archivio.length > 0 && (
        // Collegamento vero, non solo voce di sitemap: e' da qui che un crawler
        // (e un lettore) arriva alle schede degli eventi gia' svolti.
        <section className="mb-10">
          <div className="bordered-title"><h2 className="bt-heading">{t.giaSvolti}</h2></div>
          <Link href={eventiPathL(lang, '/archivio')}
            className="font-sans text-[14px] border border-line rounded-full px-4 py-2 text-ink hover:border-[#0a7343] hover:text-[#0a7343] transition-colors inline-block">
            {t.archivio}<span className="text-corpo/60 ml-1.5">{archivio.length}</span>
          </Link>
        </section>
      )}
      {sezioni.map(s => (
        <section key={s.tipo} className="mb-10">
          <div className="bordered-title"><h2 className="bt-heading">{s.titolo}</h2></div>
          <div className="flex flex-wrap gap-2">
            {s.hubs.map(h => (
              <Link key={h.slug} href={hubPath(h, lang)}
                className="font-sans text-[14px] border border-line rounded-full px-4 py-2 text-ink hover:border-[#0a7343] hover:text-[#0a7343] transition-colors">
                {titoloHub(h, lang)}
                <span className="text-corpo/60 ml-1.5">{eventiDelHub(h).length}</span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
