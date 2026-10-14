import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import {
  tuttiEventi, eventiConArchivio, eventoBySlug, eventiCorrelati, testoPiano, eventoUrl, eventoOgImage, EVENTI_BASE, type Evento,
} from '@/lib/eventi'
import { fmtData } from '@/lib/content'
import { hubBySlug, hubPath, hubUrl, titoloHub, slugifyHub, type Hub } from '@/lib/eventi-hub'
import BannerSlot from '@/components/BannerSlot'
import EventoCard from '@/components/EventoCard'
import { datiArtista, type DatiArtista, type StatoDataTour } from '@/lib/artista-evento'
import { fotoScheda, partiData } from '@/lib/evento-vista'
import FotoTesta from '@/components/evento/FotoTesta'
import InfoEvento from '@/components/evento/InfoEvento'
import BoxBiglietti from '@/components/evento/BoxBiglietti'
import BoxTappa from '@/components/evento/BoxTappa'
import PosterUfficiale from '@/components/evento/PosterUfficiale'
import CalendarioDate from '@/components/evento/CalendarioDate'
import ArticoliArtista from '@/components/evento/ArticoliArtista'
import GallerieArtista from '@/components/evento/GallerieArtista'
import { IcFreccia } from '@/components/evento/Icone'
import FaqSezione from '@/components/FaqSezione'
import DomandeEvento from '@/components/DomandeEvento'
import { faqEvento } from '@/lib/faq'
import LinkBreve from '@/components/LinkBreve'
import { linkBreveSito } from '@/lib/link-breve-sito'
import { concorsoPerEvento } from '@/lib/concorsi'
import type { ConcorsoPubblico } from '@/components/concorsi/tipi'
import BoxConcorsoEvento from '@/components/concorsi/BoxConcorsoEvento'

const CALENDARIO = 'https://www.tuttoitalia.ch/eventi'

export function generateStaticParams() {
  // Anche l'archivio: una scheda gia' indicizzata non deve diventare 404 il
  // giorno dopo l'evento, altrimenti si butta via il posizionamento costruito.
  // Corsia veloce (pubblica-eventi.yml): SOLO_EVENTI=id1,id2 costruisce solo quegli
  // eventi, SOLO_EVENTI=futuri solo quelli in programma. Le altre schede restano online
  // come sono (ogni pagina ricostruita cambia impronta e va ricaricata sul server).
  const solo = (process.env.SOLO_EVENTI || '').trim()
  if (solo === 'futuri') return tuttiEventi().map(e => ({ slug: e.slug }))
  if (solo) {
    const ids = new Set(solo.split(',').map(x => x.trim()).filter(Boolean))
    const scelti = eventiConArchivio().filter(e => ids.has(e.id))
    // nessuno trovato (evento sospeso o cancellato): basta una scheda qualsiasi per la build
    return (scelti.length ? scelti : tuttiEventi().slice(0, 1)).map(e => ({ slug: e.slug }))
  }
  return eventiConArchivio().map(e => ({ slug: e.slug }))
}

// I campi seo_title/seo_description del gestionale sono scritti per vendere
// ("Ligabue a Zurigo - Biglietti", "Acquista i biglietti su Tuttoitalia!").
// Su un evento gia' svolto diventano una promessa che la pagina non mantiene:
// chi cerca biglietti clicca e torna indietro. Per l'archivio si ricostruisce.
function metaTitolo(e: Evento): string {
  if (e.seoTitle && !e.passato) return e.seoTitle
  const luogo = e.city ? ` a ${e.city}` : ''
  const data = e.date ? `, ${fmtData(e.date, 'it')}` : ''
  // Su un evento passato "Biglietti" e' una promessa che la pagina non mantiene:
  // in SERP fa cliccare chi cerca di comprare, e quel clic torna indietro subito.
  return `${e.title}${luogo}${data} | ${e.passato ? "L'evento" : 'Biglietti ed eventi'}`
}
function metaDescr(e: Evento): string {
  if (e.seoDescription && !e.passato) return e.seoDescription
  const d = testoPiano(e.description, 155)
  if (d) return d
  const parti = [e.title, e.venue, e.city].filter(Boolean).join(', ')
  const quando = e.date ? ` il ${fmtData(e.date, 'it')}` : ''
  return e.passato
    ? `${parti}${quando}. La scheda dell'evento italiano in Svizzera: data, luogo e dettagli.`
    : `${parti}${quando}. Info, biglietti e dettagli dell'evento italiano in Svizzera.`
}
function keywordsFor(e: Evento): string[] {
  const base = [e.title, e.city, e.venue, e.category, 'eventi italiani in Svizzera', 'biglietti']
  if (e.date) base.push(fmtData(e.date, 'it'))
  // Tags scritti o generati nel gestionale; su un evento passato niente «biglietti»
  const dalGestionale = (e.keywords || []).filter(k => !e.passato || !/biglietti|tickets/i.test(k))
  return [...new Set([...base, ...dalGestionale].filter((k): k is string => Boolean(k)))]
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const e = eventoBySlug(slug)
  if (!e) return { title: 'Evento' }
  const title = metaTitolo(e)
  const description = metaDescr(e)
  // Anteprima nei link condivisi (WhatsApp, Facebook, X): la locandina; se l'evento non
  // ce l'ha, la sua foto. La card grafica /og/eventi/<slug>.png resta solo per chi non ha immagini.
  const fotoSocial = e.locandina || e.image
  return {
    title,
    description,
    keywords: keywordsFor(e),
    alternates: { canonical: eventoUrl(e.slug) },
    // schede d'archivio brevi (solo titolo, data, locandina): utili a chi legge,
    // ma mille pagine quasi uguali in Google farebbero danno a tutto il sito
    robots: e.breve ? { index: false, follow: true } : { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
    openGraph: {
      title, description, url: eventoUrl(e.slug), type: 'website', siteName: 'TuttoItalia', locale: 'it_IT',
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
function valutaPaese(paese: string | null): string {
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
function prezzoOfferta(e: Evento): number | null {
  if (e.freeEntry) return 0
  return prezzoTesto(e.price) ?? prezzoTesto(e.ticketInfo)
}

// statoData: lo stato della data scritto nel gestionale delle date dell'artista (annullata,
// rinviata), che puo' essere piu' aggiornato del calendario del sito.
function jsonLd(e: Evento, statoData: StatoDataTour | null): string {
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
    inLanguage: 'it',
    isAccessibleForFree: e.freeEntry,
    url: eventoUrl(e.slug),
  }
  if (e.endISO) data.endDate = e.endISO
  // "Campo mancante description": 34 eventi su 187 la descrizione a database non
  // ce l'hanno (i tour esteri arrivano dalle biglietterie con solo data e luogo).
  // Si ripiega sulla stessa frase che finisce nel meta description della pagina,
  // costruita da titolo, sala, citta' e data: cosi' i due testi dicono la stessa
  // cosa invece di contraddirsi, e il campo c'e' sempre.
  data.description = testoPiano(e.description, 500) || metaDescr(e)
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
        addressCountry: e.country || 'Svizzera',
      },
      ...(e.lat && e.lng ? { geo: { '@type': 'GeoCoordinates', latitude: e.lat, longitude: e.lng } } : {}),
    }
  }
  data.performer = { '@type': 'PerformingGroup', name: e.title }
  // Tags della scheda SEO: aiutano motori e assistenti generativi a collegare la pagina
  // alle domande con cui viene cercata (artista + citta', anno, varianti in tedesco)
  const kw = keywordsFor(e)
  if (kw.length) data.keywords = kw.join(', ')
  // Nessuna "offerta" su un evento gia' avvenuto o annullato: i biglietti non sono piu' in
  // vendita e dichiarare InStock sarebbe un dato strutturato falso.
  if (e.ticketUrl && !e.passato && !annullato) {
    const prezzo = prezzoOfferta(e)
    data.offers = {
      '@type': 'Offer',
      url: e.ticketUrl,
      // priceCurrency e' richiesto da Google dentro "offers" (altrimenti:
      // "Campo mancante priceCurrency"). La valuta viene dal paese dell'evento.
      priceCurrency: valutaPaese(e.country),
      ...(prezzo !== null ? { price: prezzo } : {}),
      availability: e.soldOut ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
      ...(e.dateISO ? { validFrom: e.dateISO } : {}),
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

function breadcrumbLd(e: Evento): string {
  const hc = hubCitta(e)
  const voci: Record<string, unknown>[] = [
    { '@type': 'ListItem', position: 1, name: 'Eventi italiani in Svizzera', item: `${EVENTI_BASE}/eventi` },
  ]
  if (hc) voci.push({ '@type': 'ListItem', position: 2, name: titoloHub(hc), item: hubUrl(hc) })
  voci.push({ '@type': 'ListItem', position: voci.length + 1, name: e.title, item: eventoUrl(e.slug) })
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
const declassaH1 = (html: string) => html.replace(/<(\/?)h1(?=[\s>])/gi, '<$1h2')

const BADGE = 'text-[12px] font-semibold uppercase tracking-wide px-2.5 py-1 rounded-full'

export default async function EventoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const e = eventoBySlug(slug)
  if (!e) notFound()
  const rel = eventiCorrelati(e, 4)
  const maps = mapsHref(e)
  const dataLunga = fmtData(e.date, 'it')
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
  const aggiornato = oggi ? `${oggi.giorno} ${oggi.nomeMese} ${oggi.anno}` : ''

  const articoli = (d?.articoli ?? []).map(a => ({
    slug: a.slug, title: a.title, thumb: a.thumb || a.image || null,
    data: fmtData(a.date, 'it'),
    // "Eventi (Italiano)" -> "Eventi": il suffisso lingua della rubrica non serve qui
    rubrica: (a.category_name || '').replace(/\s*\([^)]*\)\s*$/, '').trim(),
  }))
  // Il lightbox riceve al massimo 40 foto per galleria: il resto resta nell'articolo e
  // non finisce serializzato nell'HTML della scheda.
  const gallerie = (d?.gallerie ?? []).map(g => ({
    slug: g.slug, title: g.title, data: fmtData(g.date, 'it'), count: g.count, images: g.images.slice(0, 40),
  }))

  // Riquadro giallo con fondo crema per i Media Partner, come su Base44.
  const cornice = e.mediaPartner
    ? 'border-2 border-[#e6b422] bg-[#fffdf2] dark:border-[#a37f12] dark:bg-[#24211a]'
    : 'border border-line bg-card'

  return (
    <div className="ev-scheda">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(e, d?.statoCorrente ?? null) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbLd(e) }} />

      {/* ===== Breadcrumb ===== */}
      <div className="border-t border-line">
        <nav aria-label="Percorso" className="container-tt meta-text pt-5 pb-4 flex items-center gap-1.5">
          <Link href="/eventi" className="inline-flex items-center gap-1.5 hover:text-[#0a7343] dark:hover:text-[rgb(var(--ev-verde))]">
            <IcFreccia size={15} verso="sinistra" /> Eventi
          </Link>
          {e.city && (
            <>
              <span aria-hidden>·</span>
              {hc
                ? <Link href={hubPath(hc)} className="hover:text-[#0a7343] dark:hover:text-[rgb(var(--ev-verde))]">{e.city}</Link>
                : <span>{e.city}</span>}
            </>
          )}
        </nav>
      </div>

      {/* ===== Scheda: riquadro a sinistra, locandina e tour a destra =====
          Sotto lg tutto in una colonna, nell'ordine foto, titolo e info, biglietti,
          locandina, tappa e tour, banner, testo: la colonna destra e' "display: contents"
          cosi' i suoi riquadri si mescolano a quelli di sinistra. L'ordine a schermo e' lo
          stesso del codice (chi usa la tastiera o uno screen reader non salta su e giu per
          la pagina): il banner sta quindi prima del testo, non dopo. Da lg il riquadro di
          sinistra e' uno solo (testata e testo) e la colonna destra gli sta accanto. */}
      <div className="container-tt">
        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,390px)] xl:grid-cols-[minmax(0,1fr)_minmax(0,420px)] gap-x-8 gap-y-5 lg:gap-y-0 lg:grid-rows-[auto_1fr] items-start">

          {/* testata: foto, titolo, informazioni, biglietti */}
          <div className={`order-1 min-w-0 overflow-hidden rounded-2xl lg:rounded-b-none lg:border-b-0 lg:col-start-1 lg:row-start-1 ${cornice}`}>
            <FotoTesta titolo={e.title} data={e.date} citta={e.city} foto={foto} />
            <div className="p-5 sm:p-8">
              <h1 className="font-cooper font-bold text-ink text-[30px] leading-9 sm:text-[40px] sm:leading-[48px] tracking-[-.02em]">
                {e.title}
              </h1>
              <p className="font-sans text-[16px] sm:text-[17px] leading-[26px] text-corpo mt-2">
                {[dataLunga, e.time, e.venue, e.city].filter(Boolean).join(' · ')}
              </p>
              {/* badge di stato */}
              <div className="flex flex-wrap gap-2 mt-4 empty:hidden">
                {/* Chi arriva da una ricerca deve capire in un colpo d'occhio che
                    l'evento e' gia' passato, prima di cercare i biglietti. */}
                {e.passato && <span className={`${BADGE} bg-ink text-page`}>Evento concluso</span>}
                {e.mediaPartner && <span className={`${BADGE} bg-[#f7c948] text-[#3d2a00]`}>Media Partner</span>}
                {annullata && <span className={`${BADGE} bg-[#9b1c1c] text-white`}>Annullato</span>}
                {rimandata && <span className={`${BADGE} bg-[#8a5a00] text-white`}>Rimandato</span>}
                {!e.passato && !annullata && e.soldOut && <span className={`${BADGE} bg-night text-white ring-1 ring-white/25`}>Sold out</span>}
                {!e.passato && !annullata && e.lastTickets && !e.soldOut && <span className={`${BADGE} bg-[#8a5a00] text-white`}>Ultimi biglietti</span>}
                {e.freeEntry && <span className={`${BADGE} bg-[#0a7d33] text-white`}>Ingresso libero</span>}
              </div>

              {/* A due colonne (informazioni e biglietti) solo dove il riquadro e' largo abbastanza:
                  fra lg e xl il riquadro e' stretto, il box biglietti va sotto le informazioni */}
              <div className="mt-8 grid gap-7 md:grid-cols-[minmax(0,1fr)_minmax(0,290px)] lg:grid-cols-1 xl:grid-cols-[minmax(0,1fr)_minmax(0,290px)] md:gap-8 md:items-start">
                <InfoEvento e={e} mappa={maps}
                  cittaHref={hc ? hubPath(hc) : null} categoriaHref={hcat ? hubPath(hcat) : null} />
                <BoxBiglietti e={e} dataLunga={dataLunga} annullato={annullata} />
              </div>
              {/* link breve, da copiare e mandare su WhatsApp */}
              <LinkBreve url={linkBreveSito('e', e.id)} lang="it" className="mt-6" />
            </div>
          </div>

          {/* colonna destra: locandina, tour, banner */}
          <aside aria-label="Locandina e tour" className="contents lg:block lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:self-stretch lg:space-y-6">
            {foto.poster && (
              <PosterUfficiale src={foto.poster.src} w={foto.poster.w} h={foto.poster.h}
                titolo={e.title} mediaPartner={e.mediaPartner} className="order-2 lg:order-none w-full max-w-[460px] mx-auto lg:max-w-none" />
            )}
            {concorso && <BoxConcorsoEvento concorso={concorso} className="order-3 lg:order-none" />}
            {d && <BoxTappa dati={d} haCalendario={haCalendario} className="order-3 lg:order-none" />}
            <div className="order-4 lg:order-none ev-banner-fisso w-full max-w-[460px] mx-auto lg:max-w-none">
              <BannerSlot slot="evento-sidebar" variant="sidebar" lang="it" label="top" />
            </div>
          </aside>

          {/* testo dell'evento */}
          <div className={`order-5 lg:order-none ev-testo min-w-0 rounded-2xl px-5 sm:px-8 pb-5 sm:pb-8 pt-6 lg:pt-0 lg:rounded-t-none lg:border-t-0 lg:col-start-1 lg:row-start-2 ${cornice}`}>
            <div className="lg:border-t lg:border-line lg:pt-8">
              {e.description
                // Il titolo della pagina e' l'unico h1: un h1 dentro il testo scritto nel gestionale (58 eventi su 187) diventa h2.
                ? <div className="article-body" dangerouslySetInnerHTML={{ __html: declassaH1(e.description) }} />
                : <p className="font-sans text-[17px] leading-[28px] text-corpo">
                    {[e.title, e.venue, e.city].filter(Boolean).join(', ')}
                    {e.date ? `, ${dataLunga}.` : '.'} Un evento italiano in Svizzera da non perdere.
                  </p>}
            </div>
          </div>
        </div>
      </div>

      {/* ===== Sezioni a tutta larghezza: si mostrano solo se hanno qualcosa ===== */}
      <div className="container-tt">
        {d && haCalendario && (
          <CalendarioDate nome={d.nome} righe={righe} aggiornato={aggiornato} sitoWeb={d.sitoWeb} />
        )}
        {d && articoli.length > 0 && (
          <ArticoliArtista nome={d.nome} articoli={articoli} totale={d.articoliTotale} tagSlug={d.tagSlug} />
        )}
        {d && gallerie.length > 0 && <GallerieArtista nome={d.nome} gallerie={gallerie} />}
        <FaqSezione faq={faqEvento(e, { annullata: annullata || e.stato === 'Annullato', rimandata: rimandata || e.stato === 'Rimandato' })} className="mt-14" />
        {/* Domande e commenti dei lettori: privata alla redazione, domanda pubblica, commento */}
        <DomandeEvento eventoId={e.id} titolo={e.title} dataEvento={e.date ? `${dataLunga}${e.time ? `, ore ${e.time}` : ''}` : null} />
      </div>

      {/* ===== Eventi correlati ===== */}
      {rel.length > 0 && (
        <section aria-labelledby="ev-altri-titolo" className="container-tt mt-14 mb-6">
          <div className="bordered-title"><h2 id="ev-altri-titolo" className="bt-heading">Altri eventi</h2></div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-[30px] gap-y-9">
            {rel.map(r => <EventoCard key={r.id} e={r} />)}
          </div>
          <div className="mt-8 text-center">
            <a href={CALENDARIO} className="font-sans text-[15px] text-[#0a7343] dark:text-[rgb(var(--ev-verde))] hover:underline">
              Vedi il calendario completo degli eventi →
            </a>
          </div>
        </section>
      )}
    </div>
  )
}
