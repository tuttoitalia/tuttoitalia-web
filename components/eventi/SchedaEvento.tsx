import Link from '@/components/Link'
import { ISO_PAESE } from '@/lib/bandiere'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import {
  tuttiEventi, eventiConArchivio, eventoBySlug, eventiCorrelati, testoPiano, eventoOgImage, eventoInLingua, schedaTradotta, type Evento,
} from '@/lib/eventi'
import { fmtData } from '@/lib/content'
import type { Lang } from '@/lib/i18n'
import { hubBySlug, hubPath, hubUrl, titoloHub, slugifyHub, type Hub } from '@/lib/eventi-hub'
import {
  TE, OG_LOCALE, alternatesEventi, eventiPathL, eventiUrlL, eventoUrlL, dataEv, oraEv, nomeCitta, nomeCategoria, artistiPathL,
} from '@/lib/eventi-i18n'
import { TA } from '@/components/artisti/testi-artisti'
import BannerSlot from '@/components/BannerSlot'
import AltriEventi from '@/components/evento/AltriEventi'
import { datiArtista, articoliInLingua, type DatiArtista, type StatoDataTour } from '@/lib/artista-evento'
import { fotoScheda, partiData } from '@/lib/evento-vista'
import TestataEvento from '@/components/evento/TestataEvento'
import { fraseRisposta } from '@/lib/frase-evento'
import InBreve from '@/components/evento/InBreve'
import NavSezioni from '@/components/evento/NavSezioni'
import SezioneBiglietti from '@/components/evento/SezioneBiglietti'
import LuogoEvento from '@/components/evento/LuogoEvento'
import BarraBiglietti from '@/components/evento/BarraBiglietti'
import { TS } from '@/components/evento/testi-scheda'
import BoxTappa from '@/components/evento/BoxTappa'
import { classiBox } from '@/lib/impostazioni'
import PosterUfficiale from '@/components/evento/PosterUfficiale'
import CalendarioDate from '@/components/evento/CalendarioDate'
import ArticoliArtista from '@/components/evento/ArticoliArtista'
import GallerieArtista from '@/components/evento/GallerieArtista'
import DatePassate from '@/components/evento/DatePassate'
import { IcFreccia } from '@/components/evento/Icone'
import FaqSezione from '@/components/FaqSezione'
import DomandeEvento from '@/components/DomandeEvento'
import VotiEvento from '@/components/evento/VotiEvento'
import SchedeDomande from '@/components/evento/SchedeDomande'
import AvvisoArtista from '@/components/eventi/AvvisoArtista'
import { galleriePerEvento, dataGalleria, galleriaInLingua } from '@/lib/gallerie'
import { imgProps } from '@/lib/img'
import { faqEvento } from '@/lib/faq'
import LinkBreve from '@/components/LinkBreve'
import { linkBreveSito } from '@/lib/link-breve-sito'
import { concorsoPerEvento } from '@/lib/concorsi'
import type { ConcorsoPubblico } from '@/components/concorsi/tipi'
import BoxConcorsoEvento from '@/components/concorsi/BoxConcorsoEvento'
import { concorsoInLingua } from '@/lib/concorsi-lingua'

// Scheda di un evento, una per lingua: /eventi/<slug> (italiano) e /de/eventi/<slug>,
// /fr/eventi/<slug>, /en/eventi/<slug>. Le rotte in app/ sono solo il punto d'ingresso:
// tutto il resto sta qui, cosi' le quattro lingue restano la stessa pagina.

// Le schede d'archivio "brevi" esistono solo in italiano: la regola (schedaTradotta) sta in lib/eventi.ts dal
// 30.11.2026, perche' la usano anche le pagine che linkano una scheda. Resta esportata anche da qui.
export { schedaTradotta }

export function paramsSchedaEvento(lang: Lang = 'it') {
  const ok = (e: Evento) => lang === 'it' || schedaTradotta(e)
  // Anche l'archivio: una scheda gia' indicizzata non deve diventare 404 il
  // giorno dopo l'evento, altrimenti si butta via il posizionamento costruito.
  // Corsia veloce (pubblica-eventi.yml): SOLO_EVENTI=id1,id2 costruisce solo quegli
  // eventi, SOLO_EVENTI=futuri solo quelli in programma. Le altre schede restano online
  // come sono (ogni pagina ricostruita cambia impronta e va ricaricata sul server).
  const solo = (process.env.SOLO_EVENTI || '').trim()
  if (solo === 'futuri') return tuttiEventi().filter(ok).map(e => ({ slug: e.slug }))
  if (solo) {
    const ids = new Set(solo.split(',').map(x => x.trim()).filter(Boolean))
    const scelti = eventiConArchivio().filter(e => ids.has(e.id) && ok(e))
    // nessuno trovato (evento sospeso o cancellato): basta una scheda qualsiasi per la build
    return (scelti.length ? scelti : tuttiEventi().slice(0, 1)).map(e => ({ slug: e.slug }))
  }
  return eventiConArchivio().filter(ok).map(e => ({ slug: e.slug }))
}

// I campi seo_title/seo_description del gestionale sono scritti per vendere
// ("Ligabue a Zurigo - Biglietti", "Acquista i biglietti su Tuttoitalia!").
// Su un evento gia' svolto diventano una promessa che la pagina non mantiene:
// chi cerca biglietti clicca e torna indietro. Per l'archivio si ricostruisce.
// Data scritta nella lingua: in italiano resta fmtData() come prima.
const dataL = (d: string | null, lang: Lang) => (lang === 'it' ? fmtData(d, 'it') : dataEv(d, lang))

// Frasi di ripiego per titolo e descrizione, quando il gestionale non ne ha (o l'evento e' passato).
const META = {
  it: { a: 'a', il: 'il', biglietti: 'Biglietti ed eventi', evento: "L'evento",
    passato: "La scheda dell'evento italiano in Svizzera: data, luogo e dettagli.", futuro: "Info, biglietti e dettagli dell'evento italiano in Svizzera.",
    kw: ['eventi italiani in Svizzera', 'biglietti'] },
  de: { a: 'in', il: 'am', biglietti: 'Tickets und Events', evento: 'Das Event',
    passato: 'Die Seite zum italienischen Event in der Schweiz: Datum, Ort und Details.', futuro: 'Infos, Tickets und Details zum italienischen Event in der Schweiz.',
    kw: ['italienische Events Schweiz', 'Tickets'] },
  fr: { a: 'à', il: 'le', biglietti: 'Billets et événements', evento: 'L’événement',
    passato: 'La fiche de l’événement italien en Suisse : date, lieu et détails.', futuro: 'Infos, billets et détails de l’événement italien en Suisse.',
    kw: ['événements italiens en Suisse', 'billets'] },
  en: { a: 'in', il: 'on', biglietti: 'Tickets and events', evento: 'The event',
    passato: 'The page of the Italian event in Switzerland: date, venue and details.', futuro: 'Info, tickets and details of the Italian event in Switzerland.',
    kw: ['Italian events in Switzerland', 'tickets'] },
}

// Titolo e descrizione SEO del gestionale solo se dicono piu' del nome dell'evento (controllo SEO/GEO del
// 28.10.2026): molti erano il titolo nudo («Paolo Ruffini - DIN DON DOWN», senza citta' ne' data) o la riga
// automatica «Titolo · Sala · Citta' · 2027-04-04», che in Google e nelle risposte AI non spiegano niente.
const seoTitoloBuono = (e: Evento) => {
  const t = (e.seoTitle || '').trim()
  return t.length >= 30 && t.toLowerCase() !== e.title.trim().toLowerCase() && (!e.city || t.toLowerCase().includes(e.city.toLowerCase().slice(0, 4)))
}
const seoDescrBuona = (e: Evento) => {
  const d = (e.seoDescription || '').trim()
  return d.length >= 80 && !/ · /.test(d) && !/\d{4}-\d{2}-\d{2}/.test(d)
}

const BIGLIETTI_TITOLO: Record<Lang, string> = { it: 'biglietti', de: 'Tickets', fr: 'billets', en: 'tickets' }

function metaTitolo(e: Evento, lang: Lang = 'it'): string {
  if (e.seoTitle && !e.passato && seoTitoloBuono(e)) return e.seoTitle
  const m = META[lang]
  const luogo = e.city ? ` ${m.a} ${nomeCitta(e.city, lang)}` : ''
  const data = e.date ? `, ${dataL(e.date, lang)}` : ''
  // Su un evento passato "Biglietti" e' una promessa che la pagina non mantiene:
  // in SERP fa cliccare chi cerca di comprare, e quel clic torna indietro subito.
  // un solo suffisso (quello del sito, «| tuttoItalia.ch»): prima «| Biglietti ed eventi | tuttoItalia.ch»
  // portava il titolo oltre i 90 caratteri e Google lo tagliava (28.10.2026)
  return e.passato ? `${e.title}${luogo}${data}` : `${e.title}${luogo}${data}: ${BIGLIETTI_TITOLO[lang]}`
}
function metaDescr(e: Evento, lang: Lang = 'it'): string {
  if (e.seoDescription && !e.passato && seoDescrBuona(e)) return e.seoDescription
  const d = testoPiano(e.description, 155)
  if (d) return d
  const fr = fraseRisposta(e, lang)
  if (fr && fr.length <= 165) return fr
  const m = META[lang]
  const parti = [e.title, e.venue, nomeCitta(e.city, lang)].filter(Boolean).join(', ')
  const quando = e.date ? ` ${m.il} ${dataL(e.date, lang)}` : ''
  return `${parti}${quando}. ${e.passato ? m.passato : m.futuro}`
}
function keywordsFor(e: Evento, lang: Lang = 'it'): string[] {
  const base = [e.title, nomeCitta(e.city, lang), e.venue, nomeCategoria(e.category, lang), ...META[lang].kw]
  if (e.date) base.push(dataL(e.date, lang))
  // Tags scritti o generati nel gestionale; su un evento passato niente «biglietti»
  const dalGestionale = (e.keywords || []).filter(k => !e.passato || !/biglietti|tickets/i.test(k))
  return [...new Set([...base, ...dalGestionale].filter((k): k is string => Boolean(k)))]
}

export function metadataSchedaEvento(slug: string, lang: Lang = 'it'): Metadata {
  const base = eventoBySlug(slug)
  if (!base) return { title: TE[lang].eventi }
  const e = eventoInLingua(base, lang)
  const title = metaTitolo(e, lang)
  const description = metaDescr(e, lang)
  // Anteprima nei link condivisi (WhatsApp, Facebook, X): la locandina; se l'evento non
  // ce l'ha, la sua foto. La card grafica /og/eventi/<slug>.png resta solo per chi non ha immagini.
  const fotoSocial = e.locandina || e.image
  return {
    title,
    description,
    keywords: keywordsFor(e, lang),
    // scheda breve: esiste solo in italiano, niente hreflang verso pagine che non ci sono
    alternates: schedaTradotta(e) ? alternatesEventi(lang, `/${e.slug}`) : { canonical: eventoUrlL(e.slug, 'it') },
    // schede d'archivio brevi (solo titolo, data, locandina): utili a chi legge,
    // ma mille pagine quasi uguali in Google farebbero danno a tutto il sito
    // 13.11.2026: anche le schede d'archivio brevi sono indicizzabili (prima noindex), con la sala ripulita in export-eventi.mjs
    robots: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
    openGraph: {
      title, description, url: eventoUrlL(e.slug, lang), type: 'website', siteName: 'tuttoItalia.ch', locale: OG_LOCALE[lang],
      images: fotoSocial ? [fotoSocial] : [{ url: eventoOgImage(e.slug), width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [fotoSocial || eventoOgImage(e.slug)] },
  }
}

// Chi sale sul palco, per lo schema Event: si mette SEMPRE.
// Prima era un elenco chiuso di categorie ammesse ('Concerto', 'Opera lirica',
// 'Spettacolo comico', 'Teatro', 'Festival') e tutto il resto restava senza
// performer: i 36 eventi futuri senza categoria, e le categorie arrivate dopo
// come 'Musica classica'. Search Console se n'e' accorta ("Campo mancante
// performer" sul Tributo a Ennio Morricone, che ha categoria vuota).
// Provato poi a rovesciare la regola escludendo le categorie non-spettacolo:
// l'unico evento che cadeva nell'esclusione era "Andrea Zeta", categoria
// 'Festa Associazione' ma in descrizione "ANDREA Zeta live a Uster, energia e
// grandi hit", cioe' un concerto. La categoria dice CHI organizza, non se c'e'
// qualcuno che si esibisce: non e' un criterio affidabile, e filtrarci sopra
// sbagliava proprio il caso che voleva prendere.

// --- Prezzo/valuta per lo schema Offer -------------------------------------
// Google chiede priceCurrency (ISO 4217) dentro "offers". La ricaviamo dal paese
// dell'evento (calcolato dalle coordinate in scripts/export-eventi.mjs).
const VALUTE: Record<string, string> = {
  Svizzera: 'CHF', Liechtenstein: 'CHF',
  Italia: 'EUR', Germania: 'EUR', Austria: 'EUR', Francia: 'EUR', Belgio: 'EUR',
  'Paesi Bassi': 'EUR', Lussemburgo: 'EUR', Spagna: 'EUR', Portogallo: 'EUR',
  Irlanda: 'EUR', Finlandia: 'EUR', Grecia: 'EUR', Slovenia: 'EUR', Slovacchia: 'EUR',
  Croazia: 'EUR', Estonia: 'EUR', Lettonia: 'EUR', Lituania: 'EUR', Malta: 'EUR',
  Cipro: 'EUR', Monaco: 'EUR', 'San Marino': 'EUR', Andorra: 'EUR', Montenegro: 'EUR',
  'Regno Unito': 'GBP', Svezia: 'SEK', Norvegia: 'NOK', Danimarca: 'DKK',
  Polonia: 'PLN', 'Repubblica Ceca': 'CZK', Ungheria: 'HUF', Romania: 'RON',
  Bulgaria: 'BGN', Serbia: 'RSD', Turchia: 'TRY', Russia: 'RUB', Ucraina: 'UAH',
  USA: 'USD', 'Stati Uniti': 'USD', Canada: 'CAD', Messico: 'MXN',
  'Costa Rica': 'CRC', Panama: 'USD', Ecuador: 'USD', Colombia: 'COP',
  'Perù': 'PEN', Cile: 'CLP', Argentina: 'ARS', Brasile: 'BRL', Uruguay: 'UYU',
  Venezuela: 'USD', Australia: 'AUD', 'Nuova Zelanda': 'NZD', Giappone: 'JPY',
  Cina: 'CNY', 'Corea del Sud': 'KRW', Singapore: 'SGD', 'Hong Kong': 'HKD',
  Thailandia: 'THB', India: 'INR', Israele: 'ILS', 'Emirati Arabi Uniti': 'AED',
  Sudafrica: 'ZAR', Marocco: 'MAD', Tunisia: 'TND', Egitto: 'EGP',
}
export function valutaPaese(paese: string | null): string {
  return (paese && VALUTE[paese]) || 'CHF' // il sito e' svizzero: CHF come fallback
}

// Estrae il prezzo numerico piu' basso dal testo libero del campo prezzo
// ("CHF 25", "da 45.-", "25-80 EUR", "gratuito"). Ritorna null se non si capisce:
// meglio nessun prezzo che un prezzo inventato.
function prezzoTesto(txt: string | null | undefined): number | null {
  if (!txt) return null
  const t = txt.toLowerCase()
  if (/\b(gratis|gratuito|gratuita|libero|libera|free)\b/.test(t)) return 0
  const numeri = (t.match(/\d+(?:[.,]\d{1,2})?/g) || [])
    .map(n => parseFloat(n.replace(',', '.')))
    .filter(n => Number.isFinite(n))
  return numeri.length ? Math.min(...numeri) : null
}
export function prezzoOfferta(e: Evento): number | null {
  if (e.freeEntry) return 0
  return prezzoTesto(e.price) ?? prezzoTesto(e.ticketInfo)
}

// statoData: lo stato della data scritto nel gestionale delle date dell'artista (annullata,
// rinviata), che puo' essere piu' aggiornato del calendario del sito.
function jsonLd(e: Evento, statoData: StatoDataTour | null, lang: Lang): string {
  // Search Console: "Campo mancante location" (Cosmai Caffe' 2019, 16.11.2026). Senza sala ne'
  // citta' lo schema Event non e' valido e un luogo inventato sarebbe un dato falso: niente schema.
  if (!e.venue && !e.city) return ''
  const start = e.dateISO || e.date
  const annullato = e.stato === 'Annullato' || statoData === 'annullata'
  const status = e.stato === 'Rimandato' || statoData === 'rinviata' ? 'https://schema.org/EventPostponed'
    : annullato ? 'https://schema.org/EventCancelled'
    : 'https://schema.org/EventScheduled'
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: e.title,
    startDate: start,
    eventStatus: status,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    inLanguage: lang,
    isAccessibleForFree: e.freeEntry,
    url: eventoUrlL(e.slug, lang),
  }
  // Search Console: "Campo mancante endDate" (230 schede, ottobre 2026). Quasi tutti sono
  // concerti di una sera senza orario di fine a database: endDate = inizio, come gia' fa
  // tuttoitalia.de. Un orario di fine inventato sarebbe un dato falso.
  data.endDate = e.endISO || start
  // "Campo mancante description": 34 eventi su 187 la descrizione a database non
  // ce l'hanno (i tour esteri arrivano dalle biglietterie con solo data e luogo).
  // Si ripiega sulla stessa frase che finisce nel meta description della pagina,
  // costruita da titolo, sala, citta' e data: cosi' i due testi dicono la stessa
  // cosa invece di contraddirsi, e il campo c'e' sempre.
  data.description = testoPiano(e.description, 500) || metaDescr(e, lang)
  // Google chiede un'immagine per ogni evento ("Campo mancante image"). Quando la
  // locandina non c'e' a database usiamo la card social che generiamo noi per
  // quell'evento: 1200x630, con titolo, data e luogo, quindi rappresenta davvero
  // l'evento e non e' un'immagine di repertorio.
  data.image = [e.image || eventoOgImage(e.slug)]
  if (e.venue || e.city) {
    data.location = {
      '@type': 'Place',
      name: e.venue || e.city,
      address: {
        '@type': 'PostalAddress',
        ...(e.address ? { streetAddress: e.address } : {}),
        ...(e.city ? { addressLocality: e.city } : {}),
        // codice ISO (CH, DE, IT...) come chiede schema.org; se il paese non e' in tabella resta il nome
        addressCountry: ISO_PAESE[e.country || 'Svizzera']?.toUpperCase() || e.country,
      },
      ...(e.lat && e.lng ? { geo: { '@type': 'GeoCoordinates', latitude: e.lat, longitude: e.lng } } : {}),
    }
  }
  data.performer = { '@type': 'PerformingGroup', name: e.title }
  // Tags della scheda SEO: aiutano motori e assistenti generativi a collegare la pagina
  // alle domande con cui viene cercata (artista + citta', anno, varianti in tedesco)
  const kw = keywordsFor(e, lang)
  if (kw.length) data.keywords = kw.join(', ')
  // Nessuna "offerta" su un evento gia' avvenuto o annullato: i biglietti non sono piu' in
  // vendita e dichiarare InStock sarebbe un dato strutturato falso.
  // Senza link ai biglietti (161 elementi «Campo mancante offers», 29.10.2026) l'offerta punta
  // alla scheda stessa, che dice dove si comprano i biglietti: la disponibilita' non la
  // conosciamo e resta fuori.
  if (!e.passato && !annullato) {
    const prezzo = prezzoOfferta(e)
    data.offers = {
      '@type': 'Offer',
      url: e.ticketUrl || eventoUrlL(e.slug, lang),
      // priceCurrency e' richiesto da Google dentro "offers" (altrimenti:
      // "Campo mancante priceCurrency"). La valuta viene dal paese dell'evento.
      priceCurrency: valutaPaese(e.country),
      ...(prezzo !== null ? { price: prezzo } : {}),
      // availability sempre (Search Console «Campo mancante availability», 02.11.2026): esaurito, prevendita
      // se l'inizio vendita e' ancora da venire, altrimenti in vendita (la scheda dice dove si comprano)
      availability: e.soldOut ? 'https://schema.org/SoldOut'
        : e.venditaDa && Date.parse(e.venditaDa) > Date.now() ? 'https://schema.org/PreOrder'
        : 'https://schema.org/InStock',
      // validFrom: da quando i biglietti sono in vendita. Senza, Search Console segnala
      // «Campo mancante validFrom (in offers)» (24.10.2026, date tedesche di Geolier senza ora d'inizio).
      ...((e.venditaDa || e.dateISO || e.date) ? { validFrom: e.venditaDa || e.dateISO || e.date } : {}),
    }
  }
  data.organizer = { '@type': 'Organization', name: 'Tuttoitalia', url: 'https://www.tuttoitalia.ch' }
  return JSON.stringify(data)
}

// Le pagine per citta'/categoria (se esistono) sono il gradino intermedio fra
// il calendario e la singola data: linkarle da qui da' a chi legge la strada
// per "tutti gli altri eventi a Zurigo", e ai motori una struttura di sezione.
function hubCitta(e: Evento): Hub | undefined {
  return e.city ? hubBySlug('citta', slugifyHub(e.city)) : undefined
}
function hubCategoria(e: Evento): Hub | undefined {
  return e.category ? hubBySlug('categoria', slugifyHub(e.category)) : undefined
}

function breadcrumbLd(e: Evento, lang: Lang): string {
  const hc = hubCitta(e)
  const voci: Record<string, unknown>[] = [
    { '@type': 'ListItem', position: 1, name: TE[lang].h1, item: eventiUrlL(lang) },
  ]
  if (hc) voci.push({ '@type': 'ListItem', position: 2, name: titoloHub(hc, lang), item: hubUrl(hc, lang) })
  voci.push({ '@type': 'ListItem', position: voci.length + 1, name: e.title, item: eventoUrlL(e.slug, lang) })
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: voci,
  })
}

function mapsHref(e: Evento): string | null {
  if (e.lat && e.lng) return `https://www.google.com/maps/search/?api=1&query=${e.lat},${e.lng}`
  const q = [e.venue, e.address, e.city, e.country].filter(Boolean).join(', ')
  return q ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}` : null
}

// Etichette dei badge di stato: testo scuro sul giallo e sull'ambra, chiaro sul resto
// (il bianco su #d4a017 aveva un contrasto troppo basso, soprattutto sulla cornice gialla).
// Il titolo della scheda e' l'unico h1: un h1 dentro il testo scritto nel gestionale
// (capita in 58 eventi su 187) diventa h2, che nel corpo ha anche lo stile giusto.
// Testo dal gestionale: l'h1 diventa h2 (il titolo della pagina e' l'unico h1) e via i paragrafi vuoti
// (<p><br></p> dell'editor di Base44), che lasciavano buchi grandi nel testo (Cirano, 24.10.2026).
const declassaH1 = (html: string) => html
  .replace(/<(\/?)h1(?=[\s>])/gi, '<$1h2')
  .replace(/<p[^>]*>(?:\s|&nbsp;|<br\s*\/?>)*<\/p>/gi, '')
  .replace(/(?:<br\s*\/?>\s*){2,}/gi, '<br>')
  // link scritti senza https:// («www.tuttoitalia.ch/news/...»): il browser li leggeva come indirizzi relativi,
  // /eventi/www.tuttoitalia.ch/news/..., e Google li trovava in 404 (Search Console, 16.11.2026)
  .replace(/href=(["'])www\./gi, 'href=$1https://www.')
  // link interni con http:// o con la barra finale (.../news/<slug>/): rispondono 301 verso https e verso
  // l'indirizzo senza barra (public/.htaccess, regole 1a e 2). 17 nei testi degli eventi, 30.11.2026
  .replace(/href=(["'])http:\/\/www\.tuttoitalia\.ch/gi, 'href=$1https://www.tuttoitalia.ch')
  .replace(/href=(["'])(https:\/\/www\.tuttoitalia\.ch\/[^"'?#\s]+?)\/+(?=["'?#])/gi, 'href=$1$2')

const TITOLO_GALLERIA: Record<Lang, string> = { it: 'Galleria fotografica', de: 'Fotogalerie', fr: 'Galerie photos', en: 'Photo gallery' }
const FOTO: Record<Lang, string> = { it: 'foto', de: 'Fotos', fr: 'photos', en: 'photos' }
const GUARDA: Record<Lang, string> = { it: 'Guarda tutte le foto', de: 'Alle Fotos ansehen', fr: 'Voir toutes les photos', en: 'See all photos' }

const BADGE = 'text-[12px] font-semibold uppercase tracking-wide px-2.5 py-1 rounded-full'

export default function SchedaEvento({ slug, lang = 'it' }: { slug: string; lang?: Lang }) {
  const base = eventoBySlug(slug)
  if (!base) notFound()
  const e = eventoInLingua(base, lang)
  const t = TE[lang]
  const rel = eventiCorrelati(e, 6).map(r => eventoInLingua(r, lang))
  const maps = mapsHref(e)
  const dataLunga = dataL(e.date, lang)
  const citta = nomeCitta(e.city, lang)
  const hc = hubCitta(e)
  const hcat = hubCategoria(e)
  const foto = fotoScheda(e)

  // Concorso ATTIVO collegato a questo evento (riquadro "Vinci i biglietti"). Mai un errore di build per questo.
  let concorso: ConcorsoPubblico | undefined
  try { concorso = e.passato ? undefined : concorsoPerEvento(e.id) } catch { concorso = undefined }

  // Dati dell'artista (tappa, tour, date, articoli, gallerie). Se per qualunque motivo il
  // calcolo fallisce la scheda esce comunque, solo senza queste sezioni: una build di
  // trecento pagine non deve fermarsi per un'anagrafica scritta male.
  let d: DatiArtista | null = null
  // 12 articoli: oggi nessun artista ne ha di piu' (il massimo e' 12), quindi li si vede tutti
  // (tre righe da quattro); per chi ne avra' di piu' resta il link alla pagina del tag.
  try { d = datiArtista(e, { maxArticoli: 12 }) } catch { d = null }

  // Data annullata scritta nel gestionale: la scheda lo dice e non offre piu' i biglietti.
  const annullata = !e.passato && d?.statoCorrente === 'annullata'
  const rimandata = !e.passato && d?.statoCorrente === 'rinviata'
  const righe = d?.date ?? []
  // La sola riga della data corrente non e' un calendario: serve almeno un'altra data
  // (su una scheda passata non c'e' riga corrente, e anche una sola data futura vale).
  const haCalendario = righe.length > (righe.some(r => r.corrente) ? 1 : 0)
  const oggi = partiData(new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' }))
  const aggiornato = lang === 'it'
    ? (oggi ? `${oggi.giorno} ${oggi.nomeMese} ${oggi.anno}` : '')
    : dataEv(new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' }), lang)

  // nelle schede tradotte la traduzione dell'articolo, se c'e' (prima tutti i link andavano all'italiano, 30.11.2026)
  const articoli = articoliInLingua(d?.articoli ?? [], lang).map(a => ({
    slug: a.slug, title: a.title, thumb: a.thumb || a.image || null,
    data: dataL(a.date, lang),
    // "Eventi (Italiano)" -> "Eventi": il suffisso lingua della rubrica non serve qui
    rubrica: (a.category_name || '').replace(/\s*\([^)]*\)\s*$/, '').trim(),
  }))
  // Il lightbox riceve al massimo 40 foto per galleria: il resto resta nell'articolo e
  // non finisce serializzato nell'HTML della scheda.
  const gallerie = (d?.gallerie ?? []).map(g => ({
    slug: g.slug, title: g.title, data: dataL(g.date, lang), count: g.count, images: g.images.slice(0, 40),
  }))

  // Testo dell'evento in un riquadro: giallo con fondo crema per i Media Partner, come su Base44.
  const cornice = e.mediaPartner
    ? 'border-2 border-[#e6b422] bg-[#fffdf2] dark:border-[#a37f12] dark:bg-[#24211a]'
    : 'border border-line bg-card'
  const s = TS[lang]
  const url = eventoUrlL(e.slug, lang)
  const annullataTutta = annullata || e.stato === 'Annullato'
  const rimandataTutta = rimandata || e.stato === 'Rimandato'
  // barra fissa dei biglietti su telefono: solo se si possono davvero comprare
  const barra = !e.passato && !annullataTutta && !e.soldOut && !!e.ticketUrl
  const haBiglietti = e.passato || annullataTutta || !!(e.ticketUrl || e.ticketUrl2 || e.ticketInfo || e.price || e.soldOut || e.freeEntry)
  const risposta = fraseRisposta(e, lang, { annullata: annullataTutta, rimandata: rimandataTutta })
  const faqDomande = faqEvento(e, { annullata: annullataTutta, rimandata: rimandataTutta }, lang)
  const haLuogo = !!(e.venue || e.address || e.city)
  const gallerieEvento = galleriePerEvento(e.id)
  const haFoto = gallerie.length > 0 || gallerieEvento.length > 0
  const artista = d?.nome || e.title.split(/,|:| - | \| /)[0].trim()
  const avviso = <AvvisoArtista modo="bottone" artista={artista} lang={lang} />
  const SCROLL = 'scroll-mt-[calc(var(--hdr-h,64px)+76px)]'

  const voci = [
    { id: 'panoramica', testo: s.navPanoramica },
    ...(haBiglietti ? [{ id: 'biglietti', testo: s.navBiglietti }] : []),
    ...(haLuogo ? [{ id: 'luogo', testo: s.navLuogo }] : []),
    ...(d && haCalendario ? [{ id: 'date', testo: s.navDate }] : []),
    ...(d && articoli.length > 0 ? [{ id: 'articoli', testo: s.navArticoli }] : []),
    ...(haFoto ? [{ id: 'foto', testo: s.navFoto }] : []),
    { id: 'domande', testo: s.navDomande },
  ]

  return (
    <div data-evento-pagina={e.id} className={`ev-scheda ${barra ? 'pb-[88px] lg:pb-0' : ''}`}>
      {e.venue || e.city ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(e, d?.statoCorrente ?? null, lang) }} /> : null}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbLd(e, lang) }} />

      {/* ===== Breadcrumb ===== */}
      <div className="border-t border-line">
        <nav aria-label={t.percorso} className="container-tt meta-text pt-5 pb-4 flex items-center gap-1.5">
          <Link href={eventiPathL(lang)} className="inline-flex items-center gap-1.5 hover:text-[#0a7343] dark:hover:text-[rgb(var(--ev-verde))]">
            <IcFreccia size={15} verso="sinistra" /> {t.eventi}
          </Link>
          {e.city && (
            <>
              <span aria-hidden>·</span>
              {hc
                ? <Link href={hubPath(hc, lang)} className="hover:text-[#0a7343] dark:hover:text-[rgb(var(--ev-verde))]">{citta}</Link>
                : <span>{citta}</span>}
            </>
          )}
        </nav>
      </div>

      {/* Un solo contenitore per tutta la scheda: il menu delle sezioni resta fisso fino in fondo. */}
      <div className="container-tt">
        {/* ===== Testata premium: foto, titolo, data, luogo, biglietti, calendario, condividi ===== */}
        <TestataEvento e={e} foto={foto} lang={lang} annullata={annullataTutta} rimandata={rimandataTutta} url={url} dataLunga={dataLunga} />

        {/* ===== In breve: data, porte, inizio, sala, citta, prezzo, biglietti, categoria ===== */}
        <InBreve e={e} lang={lang} annullata={annullataTutta} rimandata={rimandataTutta}
          cittaHref={hc ? hubPath(hc, lang) : null} categoriaHref={hcat ? hubPath(hcat, lang) : null}
          dataNeiBiglietti={haBiglietti && !e.passato && !annullataTutta} />

        <NavSezioni voci={voci} etichetta={s.sezioni} />

        {/* ===== Corpo: a sinistra testo, biglietti e luogo; a destra concorso, locandina, tour, banner =====
            Sotto lg una colonna sola: la colonna destra e' "display: contents" e i suoi riquadri si
            mettono in fila con order (concorso subito in alto, locandina dopo il luogo). */}
        <div className="mt-8 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)] xl:grid-cols-[minmax(0,1fr)_minmax(0,410px)] gap-x-10 gap-y-10 items-start">
          <div className="order-2 lg:order-none lg:col-start-1 lg:row-start-1 min-w-0 space-y-12">
            <section id="panoramica" aria-labelledby="ev-panoramica-titolo" className={SCROLL}>
              <h2 id="ev-panoramica-titolo" className="font-sans font-extrabold text-ink text-[24px] sm:text-[28px] tracking-[-.025em]">{s.lEvento}</h2>
              <div className={`ev-testo mt-4 min-w-0 rounded-2xl px-5 py-6 sm:p-8 ${cornice}`}>
                {/* risposta in una frase (chi, quando, dove, porte, prezzo): la riga che Google e le AI citano (28.10.2026) */}
                {risposta && <p className="ev-risposta mb-5 font-sans font-semibold text-[18px] leading-[28px] text-ink">{risposta}</p>}
                {e.description
                  // Il titolo della pagina e' l'unico h1: un h1 dentro il testo scritto nel gestionale (58 eventi su 187) diventa h2.
                  ? <div className="article-body" dangerouslySetInnerHTML={{ __html: declassaH1(e.description) }} />
                  : <p className="font-sans text-[17px] leading-[28px] text-corpo">
                      {[e.title, e.venue, citta].filter(Boolean).join(', ')}
                      {e.date ? `, ${dataLunga}.` : '.'} {!e.passato && t.fallback}
                    </p>}
                {/* link breve, da copiare e mandare su WhatsApp */}
                <LinkBreve url={linkBreveSito('e', e.id)} lang={lang} className="mt-6" />
              </div>
              {!haBiglietti && avviso}
            </section>

            {haBiglietti && (
              <SezioneBiglietti e={e} lang={lang} annullata={annullataTutta} dataLunga={dataLunga}>
                {/* avviso email per le nuove date dell'artista (membri) */}
                {avviso}
              </SezioneBiglietti>
            )}

            {haLuogo && <LuogoEvento e={e} lang={lang} mappa={maps} cittaHref={hc ? hubPath(hc, lang) : null} />}
          </div>

          <aside aria-label={t.locandinaTour} className="contents lg:block lg:col-start-2 lg:row-start-1 lg:self-stretch lg:space-y-6">
            {concorso && <BoxConcorsoEvento concorso={concorsoInLingua(concorso, lang)} lang={lang} className="order-1 lg:order-none" />}
            {foto.poster && (
              <PosterUfficiale src={foto.poster.src} w={foto.poster.w} h={foto.poster.h}
                titolo={e.title} mediaPartner={e.mediaPartner} lang={lang} className="order-3 lg:order-none w-full max-w-[460px] mx-auto lg:max-w-none" />
            )}
            {d && <BoxTappa dati={d} haCalendario={haCalendario} lang={lang} className={`order-4 lg:order-none ${classiBox('evento_tappa')}`} />}
            {/* con la seconda copertina il banner non resta fisso: le scorrerebbe sopra */}
            <div className={`order-5 lg:order-none ${e.locandina2 ? '' : 'ev-banner-fisso '}w-full max-w-[460px] mx-auto lg:max-w-none`}>
              <BannerSlot slot="evento-sidebar" variant="sidebar" lang={lang} label="top" />
            </div>
            {/* seconda copertina (Poster 2 del gestionale), sotto il banner */}
            {e.locandina2 && (
              <PosterUfficiale src={e.locandina2} w={null} h={null} titolo={e.title} mediaPartner={false} lang={lang} senzaTitolo
                className="order-6 lg:order-none w-full max-w-[460px] mx-auto lg:max-w-none" />
            )}
          </aside>
        </div>

        {/* ===== Sezioni a tutta larghezza: si mostrano solo se hanno qualcosa ===== */}
        {d && haCalendario && (
          <CalendarioDate nome={d.nome} righe={righe} aggiornato={aggiornato} sitoWeb={d.sitoWeb} lang={lang} artistaSlug={d.slug} />
        )}
        {/* pagina dell'artista (/artisti/<slug>), sempre online: c'e' solo per gli artisti del gestionale */}
        {d?.paginaArtista && (
          <p className={haCalendario ? 'mt-4' : 'mt-14'}>
            <Link href={artistiPathL(lang, `/${d.paginaArtista}`)}
              className="inline-flex items-center gap-2 font-sans font-bold text-[16px] text-[#0a7343] dark:text-[rgb(var(--ev-verde))] hover:underline">
              {TA[lang].paginaArtista(d.nome)} <IcFreccia size={15} />
            </Link>
          </p>
        )}
        {d && d.passati.length > 0 && (
          <DatePassate nome={d.nome} eventi={d.passati.filter(x => lang === 'it' || schedaTradotta(x)).slice(0, 12).map(x => eventoInLingua(x, lang))} lang={lang} />
        )}
        {d && articoli.length > 0 && (
          <div id="articoli" className={SCROLL}>
            <ArticoliArtista nome={d.nome} articoli={articoli} totale={d.articoliTotale} tagSlug={d.tagSlug} lang={lang} />
          </div>
        )}
        {haFoto && (
          <div id="foto" className={SCROLL}>
            {d && gallerie.length > 0 && <GallerieArtista nome={d.nome} gallerie={gallerie} lang={lang} />}
            {/* Gallerie fotografiche di questo evento (www.tuttoitalia.ch/foto, prime 5 dal vecchio sito) */}
            {gallerieEvento.map(g => (
              <section key={g.slug} aria-label={TITOLO_GALLERIA[lang]} className="mt-14">
                <div className="bordered-title"><h2 className="bt-heading">{TITOLO_GALLERIA[lang]}</h2></div>
                <Link href={galleriaInLingua(g, lang).href} className="group grid sm:grid-cols-[minmax(0,320px)_1fr] gap-5 items-center">
                  <div className="aspect-[4/3] overflow-hidden rounded-xl bg-line/50">
                    {g.copertina && /* eslint-disable-next-line @next/next/no-img-element */
                      <img {...imgProps(g.copertina, '(min-width:640px) 320px, 100vw', [480, 640])} alt={g.titolo} loading="lazy" className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300" />}
                  </div>
                  <div>
                    <p className="card-title group-hover:text-primary">{galleriaInLingua(g, lang).titolo}</p>
                    <p className="font-sans text-[15px] text-corpo mt-1">{[dataGalleria(g.data), `${g.foto.length} ${FOTO[lang]}`].filter(Boolean).join(' · ')}</p>
                    <p className="font-sans text-[15px] text-[#0a7343] dark:text-[rgb(var(--ev-verde))] font-semibold mt-2">{GUARDA[lang]} ›</p>
                  </div>
                </Link>
              </section>
            ))}
          </div>
        )}
        <div id="domande" className={SCROLL}>
          {/* Riquadro unico «Domande e voti» (proposta B, 20.10.2026): schede Domande frequenti,
              Chiedi (alla redazione, domanda pubblica, commento) e Dai lettori; a destra il voto. */}
          <SchedeDomande lang={lang} sopra={[e.title, citta].filter(Boolean).join(' · ')} nFaq={faqDomande.length}
            faq={<FaqSezione faq={faqDomande} fisarmonica />}
            chiedi={<DomandeEvento eventoId={e.id} titolo={e.title} lang={lang} dataEvento={e.date ? `${dataLunga}${oraEv(e.time, lang)}` : null} parte="form" />}
            lettori={<>
              <DomandeEvento eventoId={e.id} titolo={e.title} lang={lang} parte="elenchi" />
              <VotiEvento eventoId={e.id} lang={lang} parte="commenti" />
            </>}
            voto={<VotiEvento eventoId={e.id} lang={lang} parte="laterale" />} />
        </div>

        {/* ===== Eventi correlati ===== */}
        {rel.length > 0 && (
          <section aria-labelledby="ev-altri-titolo" className="mt-14 pt-8 border-t-[1.5px] border-[rgb(var(--hairline))] mb-6">
            <h2 id="ev-altri-titolo" className="mb-4 font-sans font-extrabold text-ink text-[24px] sm:text-[28px] tracking-[-.025em]">{t.altriEventi}</h2>
            <AltriEventi eventi={rel} lang={lang} />
            <div className="mt-8 text-center">
              <a href={eventiUrlL(lang)} className="inline-flex items-center h-[46px] px-6 rounded-full border-[1.5px] border-ink font-sans font-bold text-[15px] text-ink hover:bg-ink hover:text-[rgb(var(--bg))] transition-colors">
                {t.calendarioCompleto}
              </a>
            </div>
          </section>
        )}
      </div>

      {barra && (
        <BarraBiglietti evento={e.id} titolo={e.title} quando={[dataLunga + oraEv(e.time, lang), citta].filter(Boolean).join(' · ')}
          href={e.ticketUrl!} etichetta={s.biglietti} oro={e.mediaPartner} osserva="ev-cta" />
      )}
    </div>
  )
}
