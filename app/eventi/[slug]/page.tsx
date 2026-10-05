import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import {
  tuttiEventi, eventiConArchivio, eventoBySlug, eventiCorrelati, testoPiano, eventoUrl, eventoOgImage, EVENTI_BASE, type Evento,
} from '@/lib/eventi'
import { fmtData } from '@/lib/content'
import { hubBySlug, hubPath, hubUrl, titoloHub, slugifyHub, type Hub } from '@/lib/eventi-hub'
import BannerSlot from '@/components/BannerSlot'
import { stileFotoCentrata } from '@/lib/foto-focus'
import { imgProps } from '@/lib/img'
import EventoCard from '@/components/EventoCard'
import { dateItaliaPer } from '@/lib/tour-italia'

const CALENDARIO = 'https://concorsi.tuttoitalia.ch/CalendarioEventi'

export function generateStaticParams() {
  // Anche l'archivio: una scheda gia' indicizzata non deve diventare 404 il
  // giorno dopo l'evento, altrimenti si butta via il posizionamento costruito.
  return eventiConArchivio().map(e => ({ slug: e.slug }))
}

// I campi seo_title/seo_description del gestionale sono scritti per vendere
// ("Ligabue a Zurigo - Biglietti", "Acquista i biglietti su Tuttoitalia!").
// Su un evento gia' svolto diventano una promessa che la pagina non mantiene:
// chi cerca biglietti clicca e torna indietro. Per l'archivio si ricostruisce.
function metaTitolo(e: Evento): string {
  if (e.seoTitle && !e.passato) return e.seoTitle
  const luogo = e.city ? ` a ${e.city}` : ''
  const data = e.date ? ` — ${fmtData(e.date, 'it')}` : ''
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
  return [...new Set(base.filter((k): k is string => Boolean(k)))]
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const e = eventoBySlug(slug)
  if (!e) return { title: 'Evento' }
  const title = metaTitolo(e)
  const description = metaDescr(e)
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
      images: e.breve && e.image ? [e.image] : [{ url: eventoOgImage(e.slug), width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [e.breve && e.image ? e.image : eventoOgImage(e.slug)] },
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
// grandi hit" — cioe' un concerto. La categoria dice CHI organizza, non se c'e'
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

function jsonLd(e: Evento): string {
  const start = e.dateISO || e.date
  const status = e.stato === 'Rimandato' ? 'https://schema.org/EventPostponed'
    : e.stato === 'Annullato' ? 'https://schema.org/EventCancelled'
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
  // Nessuna "offerta" su un evento gia' avvenuto: i biglietti non sono piu' in
  // vendita e dichiarare InStock sarebbe un dato strutturato falso.
  if (e.ticketUrl && !e.passato) {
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
    { '@type': 'ListItem', position: 1, name: 'Eventi italiani in Svizzera', item: `${EVENTI_BASE}/eventi/` },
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

export default async function EventoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const e = eventoBySlug(slug)
  if (!e) notFound()
  const rel = eventiCorrelati(e, 4)
  const maps = mapsHref(e)
  const dataLunga = fmtData(e.date, 'it')
  const tourItalia = dateItaliaPer(e.title)

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(e) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbLd(e) }} />

      {/* ===== Testata ===== */}
      <div className="border-t border-line">
        <div className="max-w-[980px] mx-auto px-5 sm:px-10 pt-5 pb-8">
          <nav className="meta-text mb-3">
            <Link href="/eventi" className="hover:text-[#0a7343]">Eventi</Link>
            {e.city && (
              <> · {hubCitta(e)
                ? <Link href={hubPath(hubCitta(e)!)} className="hover:text-[#0a7343]">{e.city}</Link>
                : <span>{e.city}</span>}</>
            )}
          </nav>
          {e.category && (
            hubCategoria(e)
              ? <Link href={hubPath(hubCategoria(e)!)} className="uppercase-cat text-adlabel hover:text-[#0a7343]">{e.category}</Link>
              : <span className="uppercase-cat text-adlabel">{e.category}</span>
          )}
          <h1 className="font-cooper font-bold text-ink text-[30px] leading-9 sm:text-[45px] sm:leading-[55px] tracking-[-.02em] mt-2.5 mb-4">
            {e.title}
          </h1>
          <p className="font-sans text-[17px] sm:text-[19px] leading-[28px] text-corpo">
            {[dataLunga, e.time, e.venue, e.city].filter(Boolean).join(' · ')}
          </p>
          {/* badge di stato */}
          <div className="flex flex-wrap gap-2 mt-4">
            {/* Chi arriva da una ricerca deve capire in un colpo d'occhio che
                l'evento e' gia' passato, prima di cercare i biglietti. */}
            {e.passato && <span className="text-[12px] font-semibold uppercase tracking-wide bg-corpo text-white px-2.5 py-1 rounded-full">Evento concluso</span>}
            {e.mediaPartner && <span className="text-[12px] font-semibold uppercase tracking-wide bg-[#d4a017] text-white px-2.5 py-1 rounded-full">Media Partner</span>}
            {!e.passato && e.soldOut && <span className="text-[12px] font-semibold uppercase tracking-wide bg-night text-white px-2.5 py-1 rounded-full">Sold out</span>}
            {!e.passato && e.lastTickets && !e.soldOut && <span className="text-[12px] font-semibold uppercase tracking-wide bg-[#b8860b] text-white px-2.5 py-1 rounded-full">Ultimi biglietti</span>}
            {e.freeEntry && <span className="text-[12px] font-semibold uppercase tracking-wide bg-[#0a7d33] text-white px-2.5 py-1 rounded-full">Ingresso libero</span>}
          </div>
        </div>
      </div>

      {/* ===== Locandina ===== */}
      {e.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img {...imgProps(e.image, '(min-width: 1180px) 1100px, 100vw', [480, 640, 960, 1200, 1600])} alt={e.title} fetchPriority="high" style={stileFotoCentrata(e.focus, 1.6)} className="w-full max-h-[720px] object-cover bg-line" />
      ) : (
        <div className="w-full h-[220px] sm:h-[300px] bg-night flex items-center justify-center">
          <span className="font-cooper text-white/90 text-[22px] sm:text-[30px] text-center px-6">{e.title}</span>
        </div>
      )}

      {/* ===== Corpo: dettagli | descrizione | correlati ===== */}
      <div className="container-tt">
        <div className="grid lg:grid-cols-[1fr_.42fr] gap-x-[40px] items-start pt-10">
          {/* colonna principale */}
          <article className="min-w-0 max-w-[720px]">
            {e.description
              ? <div className="article-body" dangerouslySetInnerHTML={{ __html: e.description }} />
              : <p className="font-sans text-[17px] leading-[28px] text-corpo">
                  {[e.title, e.venue, e.city].filter(Boolean).join(', ')}
                  {e.date ? ` — ${dataLunga}.` : '.'} Un evento italiano in Svizzera da non perdere.
                </p>}

            {/* Su un evento concluso i bottoni "Acquista i biglietti" mandano su
                pagine di rivendita morte: si sostituiscono con la riga di chiusura. */}
            {e.passato ? (
              <p className="mt-8 font-sans text-[15px] text-corpo border-l-2 border-line pl-4">
                Questo evento si è svolto{dataLunga ? ` il ${dataLunga}` : ''}
                {e.city ? ` a ${e.city}` : ''}. I biglietti non sono più in vendita.
              </p>
            ) : (e.ticketUrl || e.ticketInfo) && (
              <div className="mt-8 flex flex-wrap items-center gap-3">
                {e.ticketUrl && !e.soldOut && (
                  <a href={e.ticketUrl} target="_blank" rel="noopener noreferrer nofollow"
                    className="inline-flex items-center gap-2 bg-[#0e8a55] text-white font-semibold text-[15px] px-6 py-3 rounded-full hover:bg-[#0a7343]">
                    Acquista i biglietti
                  </a>
                )}
                {e.ticketUrl2 && !e.soldOut && (
                  <a href={e.ticketUrl2} target="_blank" rel="noopener noreferrer nofollow"
                    className="inline-flex items-center gap-2 border border-ink text-ink font-semibold text-[15px] px-6 py-3 rounded-full hover:bg-night hover:text-white transition-colors">
                    Altra rivendita
                  </a>
                )}
                {e.ticketInfo && <span className="font-sans text-[14px] text-corpo">{e.ticketInfo}</span>}
              </div>
            )}

            {/* Le date dello stesso tour in Italia: non sono eventi del calendario,
                solo un servizio per chi segue l'artista (vedi lib/tour-italia.ts). */}
            {tourItalia.length > 0 && (
              <section className="mt-10 border-t border-line pt-6">
                <h2 className="font-cooper font-semibold text-[20px] text-ink mb-1">Il tour in Italia</h2>
                <p className="font-sans text-[14px] text-corpo mb-4">
                  {tourItalia[0].artist} suona anche in Italia{tourItalia[0].tour ? ` con ${tourItalia[0].tour}` : ''}:
                </p>
                <ul className="divide-y divide-line border-y border-line">
                  {tourItalia.map(d => (
                    <li key={`${d.date}-${d.city}`} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-2.5 font-sans text-[15px]">
                      <span>
                        <span className="text-ink font-semibold">{fmtData(d.date, 'it')}</span>
                        <span className="text-corpo"> · {d.city}{d.venue ? `, ${d.venue}` : ''}</span>
                      </span>
                      {d.ticket && (
                        <a href={d.ticket} target="_blank" rel="noopener noreferrer nofollow" className="text-[14px] text-[#0a7343] hover:underline">
                          Biglietti →
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </article>

          {/* sidebar dettagli */}
          <aside className="mt-10 lg:mt-0 lg:sticky lg:top-[95px]">
            <div className="border border-line rounded-lg p-5">
              <h2 className="font-cooper font-semibold text-[15px] text-ink mb-4 uppercase tracking-wide">Informazioni</h2>
              <dl className="space-y-3 text-[15px]">
                <Riga t="Data">{dataLunga || '—'}{e.time ? `, ore ${e.time}` : ''}</Riga>
                {e.venue && <Riga t="Luogo">{e.venue}</Riga>}
                {(e.address || e.city) && <Riga t="Dove">{[e.address, e.city].filter(Boolean).join(', ')}</Riga>}
                {e.category && (
                  <Riga t="Categoria">
                    {hubCategoria(e)
                      ? <Link href={hubPath(hubCategoria(e)!)} className="text-[#0a7343] hover:underline">{e.category}</Link>
                      : e.category}
                  </Riga>
                )}
              </dl>
              {hubCitta(e) && (
                <Link href={hubPath(hubCitta(e)!)}
                  className="mt-4 block font-sans text-[14px] text-[#0a7343] hover:underline">
                  Tutti gli eventi italiani a {e.city} →
                </Link>
              )}
              {maps && (
                <a href={maps} target="_blank" rel="noopener noreferrer"
                  className="mt-4 inline-block font-sans text-[14px] text-[#0a7343] hover:underline">
                  Apri la mappa →
                </a>
              )}
            </div>
            <div className="mt-6">
              <BannerSlot slot="evento-sidebar" variant="sidebar" lang="it" label="top" />
            </div>
          </aside>
        </div>
      </div>

      {/* ===== Eventi correlati ===== */}
      {rel.length > 0 && (
        <section className="container-tt mt-14 mb-6">
          <div className="bordered-title"><h3 className="bt-heading">Altri eventi</h3></div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-[30px] gap-y-9">
            {rel.map(r => <EventoCard key={r.id} e={r} />)}
          </div>
          <div className="mt-8 text-center">
            <a href={CALENDARIO} className="font-sans text-[15px] text-[#0a7343] hover:underline">
              Vedi il calendario completo degli eventi →
            </a>
          </div>
        </section>
      )}
    </div>
  )
}

function Riga({ t, children }: { t: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="meta-text">{t}</dt>
      <dd className="font-sans text-ink">{children}</dd>
    </div>
  )
}
