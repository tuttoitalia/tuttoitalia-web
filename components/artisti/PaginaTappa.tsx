import { valutaPaese, prezzoOfferta } from '@/components/eventi/SchedaEvento'
import { eventoBySlug } from '@/lib/eventi'
import { attrBiglietti } from '@/lib/biglietti-click'
import Link from '@/components/Link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import type { Lang } from '@/lib/i18n'
import type { Evento } from '@/lib/eventi'
import type { RigaTour } from '@/lib/artista-evento'
import { tappa, slugTappa, tutteLeTappe } from '@/lib/tappe'
import { ldJson, ORG_ID } from '@/lib/schema'
import { bandieraSrc, ISO_PAESE } from '@/lib/bandiere'
import {
  OG_LOCALE, alternatesArtisti, artistiPathL, artistiUrlL, eventoPathL, dataEv, dataConGiornoEv, nomeCittaFiltro, nomePaese, oraEv,
} from '@/lib/eventi-i18n'
import { RigaDataEvento } from '@/components/evento/InBreve'
import { IcBiglietto, IcEsterno, IcPin } from '@/components/evento/Icone'

// Pagina di una data del tour senza scheda nel calendario (Cirano, 24.10.2026), nelle quattro lingue.
// Pensata per Google (SEO: titolo, descrizione, hreflang, MusicEvent), per le risposte delle AI (GEO e
// LLMO: frase di risposta con artista, data, sala e citta', fonte TuttoItalia nei dati strutturati) e
// per il riquadro in cima a Google (AEO: domande frequenti brevi con FAQPage). Dati: lib/tappe.ts.

type T = {
  artisti: string
  h1: (n: string, c: string) => string
  risposta: (n: string, c: string, p: string, quando: string, sala: string, tour: string | null, num: number, tot: number) => string
  sala: string; citta: string; paese: string; tour: string; stato: string
  confermata: string; soldOut: string; annullata: string; rinviata: string
  biglietti: string; bigliettiUfficiali: (n: string) => string; nessunLink: string
  diffida: string
  svizzera: (n: string) => string; nessunaSvizzera: string; altre: (n: string) => string; tutte: (n: string) => string
  faq: string
  qQuando: (n: string, c: string) => string; qDove: string; qBiglietti: string; qSvizzera: (n: string) => string
  aBiglietti: (link: boolean, sito: boolean, n: string) => string
  dettagli: string
  svolto: string
  rispostaPassata: (n: string, c: string, p: string, quando: string, sala: string, tour: string | null) => string
  qQuandoPassata: (n: string, c: string) => string
  aBigliettiPassata: string
  prossime: (n: string) => string
  /** titolo per Google: artista, citta', data e biglietti entro i ~60 caratteri visibili (27.11.2026) */
  metaTitolo: (n: string, c: string, d: string) => string
  metaDescr: (n: string, c: string, d: string, sala: string, tour: string | null) => string
  /** tappe gia' passate: al passato e senza biglietti, che non si vendono piu' (30.11.2026, 32 pagine) */
  metaTitoloPassata: (n: string, c: string, d: string) => string
  metaDescrPassata: (n: string, c: string, d: string, sala: string, tour: string | null) => string
}

const TT: Record<Lang, T> = {
  it: {
    artisti: 'Artisti',
    h1: (n, c) => `${n} a ${c}`,
    risposta: (n, c, p, q, s, tour, num, tot) => `${n} è in concerto a ${c} (${p}) ${q}${s ? `: sala ${s}` : ''}. ${tour ? `Fa parte del «${tour}»` : 'Fa parte del tour'}, data ${num} di ${tot} in programma.`,
    sala: 'Sala', citta: 'Città', paese: 'Paese', tour: 'Tour', stato: 'Stato',
    confermata: 'Confermata', soldOut: 'Sold out', annullata: 'Annullata', rinviata: 'Rinviata',
    biglietti: 'Acquista i biglietti', bigliettiUfficiali: n => `Biglietti sul sito di ${n}`, nessunLink: 'Il link ai biglietti per questa data non è ancora disponibile.',
    diffida: 'Acquista solo dai canali ufficiali: i biglietti comprati da privati o su siti di rivendita non autorizzati possono non essere validi.',
    svizzera: n => `${n} in Svizzera`, nessunaSvizzera: 'Per ora nessuna data in Svizzera.', altre: n => `Altre date di ${n}`, tutte: n => `Tutte le date di ${n}`,
    faq: 'Domande frequenti',
    qQuando: (n, c) => `Quando canta ${n} a ${c}?`, qDove: 'Dove si svolge il concerto?', qBiglietti: 'Dove si comprano i biglietti?', qSvizzera: n => `${n} canta anche in Svizzera?`,
    aBiglietti: (link, sito, n) => link ? 'Sul canale di vendita ufficiale indicato in questa pagina.' : sito ? `Sul sito ufficiale di ${n}, che pubblica i canali di vendita di ogni data.` : 'Il canale di vendita non è ancora noto: lo aggiungiamo appena è pubblicato.',
    dettagli: 'Dettagli',
    svolto: 'Concerto già svolto',
    rispostaPassata: (n, c, p, q, s, tour) => `${n} ha cantato a ${c} (${p}) ${q}${s ? `: sala ${s}` : ''}.${tour ? ` Era una data del «${tour}».` : ''}`,
    qQuandoPassata: (n, c) => `Quando ha cantato ${n} a ${c}?`,
    aBigliettiPassata: 'Il concerto si è già svolto: le prossime date sono nella pagina dell’artista.',
    prossime: n => `Prossime date di ${n}`,
    metaTitolo: (n, c, d) => `${n} a ${c}, ${d}: biglietti`,
    metaDescr: (n, c, d, s, tour) => `${n} in concerto a ${c} il ${d}${s ? ` (${s})` : ''}${tour ? `, ${tour}` : ''}. Orario, sala, biglietti ufficiali e tutte le date in Svizzera.`,
    metaTitoloPassata: (n, c, d) => `${n} a ${c}, ${d}: il concerto`,
    metaDescrPassata: (n, c, d, s, tour) => `${n} ha suonato a ${c} il ${d}${s ? ` (${s})` : ''}${tour ? `, ${tour}` : ''}. La tappa e le prossime date del tour in Svizzera.`,
  },
  de: {
    artisti: 'Künstler',
    h1: (n, c) => `${n} in ${c}`,
    risposta: (n, c, p, q, s, tour, num, tot) => `${n} tritt in ${c} (${p}) auf: ${q}${s ? `, Halle ${s}` : ''}. ${tour ? `Teil der «${tour}»` : 'Teil der Tour'}: Datum ${num} von ${tot}.`,
    sala: 'Halle', citta: 'Stadt', paese: 'Land', tour: 'Tour', stato: 'Status',
    confermata: 'Bestätigt', soldOut: 'Ausverkauft', annullata: 'Abgesagt', rinviata: 'Verschoben',
    biglietti: 'Tickets kaufen', bigliettiUfficiali: n => `Tickets auf der Website von ${n}`, nessunLink: 'Der Ticketlink für dieses Datum ist noch nicht verfügbar.',
    diffida: 'Kaufe nur über offizielle Kanäle: Tickets von Privatpersonen oder nicht autorisierten Wiederverkaufsseiten sind möglicherweise ungültig.',
    svizzera: n => `${n} in der Schweiz`, nessunaSvizzera: 'Derzeit kein Datum in der Schweiz.', altre: n => `Weitere Daten von ${n}`, tutte: n => `Alle Daten von ${n}`,
    faq: 'Häufige Fragen',
    qQuando: (n, c) => `Wann tritt ${n} in ${c} auf?`, qDove: 'Wo findet das Konzert statt?', qBiglietti: 'Wo gibt es Tickets?', qSvizzera: n => `Tritt ${n} auch in der Schweiz auf?`,
    aBiglietti: (link, sito, n) => link ? 'Über den offiziellen Verkaufskanal auf dieser Seite.' : sito ? `Auf der offiziellen Website von ${n}, die die Verkaufskanäle jedes Datums angibt.` : 'Der Verkaufskanal ist noch nicht bekannt: Wir ergänzen ihn, sobald er veröffentlicht ist.',
    dettagli: 'Details',
    svolto: 'Konzert bereits vorbei',
    rispostaPassata: (n, c, p, q, s, tour) => `${n} trat in ${c} (${p}) auf: ${q}${s ? `, Halle ${s}` : ''}.${tour ? ` Ein Datum der «${tour}».` : ''}`,
    qQuandoPassata: (n, c) => `Wann trat ${n} in ${c} auf?`,
    aBigliettiPassata: 'Das Konzert hat bereits stattgefunden: Die nächsten Daten stehen auf der Seite des Künstlers.',
    prossime: n => `Nächste Daten von ${n}`,
    metaTitolo: (n, c, d) => `${n} in ${c}, ${d}: Tickets`,
    metaDescr: (n, c, d, s, tour) => `${n} live in ${c} am ${d}${s ? ` (${s})` : ''}${tour ? `, ${tour}` : ''}. Zeit, Halle, offizielle Tickets: alle Daten in der Schweiz.`,
    metaTitoloPassata: (n, c, d) => `${n} in ${c}, ${d}: das Konzert`,
    metaDescrPassata: (n, c, d, s, tour) => `${n} spielte am ${d} in ${c}${s ? ` (${s})` : ''}${tour ? `, ${tour}` : ''}. Das Konzert und die nächsten Tourdaten in der Schweiz.`,
  },
  fr: {
    artisti: 'Artistes',
    h1: (n, c) => `${n} à ${c}`,
    risposta: (n, c, p, q, s, tour, num, tot) => `${n} est en concert à ${c} (${p}) : ${q}${s ? `, salle ${s}` : ''}. ${tour ? `Une étape du «${tour}»` : 'Une étape de la tournée'}, date ${num} sur ${tot}.`,
    sala: 'Salle', citta: 'Ville', paese: 'Pays', tour: 'Tournée', stato: 'Statut',
    confermata: 'Confirmée', soldOut: 'Complet', annullata: 'Annulée', rinviata: 'Reportée',
    biglietti: 'Acheter les billets', bigliettiUfficiali: n => `Billets sur le site de ${n}`, nessunLink: 'Le lien des billets pour cette date n’est pas encore disponible.',
    diffida: 'Achète uniquement sur les canaux officiels : les billets achetés à des particuliers ou sur des sites de revente non autorisés peuvent ne pas être valables.',
    svizzera: n => `${n} en Suisse`, nessunaSvizzera: 'Pour l’instant aucune date en Suisse.', altre: n => `Autres dates de ${n}`, tutte: n => `Toutes les dates de ${n}`,
    faq: 'Questions fréquentes',
    qQuando: (n, c) => `Quand a lieu le concert de ${n} à ${c} ?`, qDove: 'Où se déroule le concert ?', qBiglietti: 'Où acheter les billets ?', qSvizzera: n => `Y a-t-il des dates de ${n} en Suisse ?`,
    aBiglietti: (link, sito, n) => link ? 'Sur le canal de vente officiel indiqué sur cette page.' : sito ? `Sur le site officiel de ${n}, qui publie les canaux de vente de chaque date.` : 'Le canal de vente n’est pas encore connu : nous l’ajoutons dès sa publication.',
    dettagli: 'Détails',
    svolto: 'Concert déjà passé',
    rispostaPassata: (n, c, p, q, s, tour) => `${n} a joué à ${c} (${p}) : ${q}${s ? `, salle ${s}` : ''}.${tour ? ` Une date du «${tour}».` : ''}`,
    qQuandoPassata: (n, c) => `Quand a eu lieu le concert de ${n} à ${c} ?`,
    aBigliettiPassata: 'Le concert a déjà eu lieu : les prochaines dates sont sur la page de l’artiste.',
    prossime: n => `Prochaines dates de ${n}`,
    metaTitolo: (n, c, d) => `${n} à ${c}, ${d} : billets`,
    metaDescr: (n, c, d, s, tour) => `${n} en concert à ${c} le ${d}${s ? ` (${s})` : ''}${tour ? `, ${tour}` : ''}. Horaire, salle, billets officiels : toutes les dates en Suisse.`,
    metaTitoloPassata: (n, c, d) => `${n} à ${c}, ${d} : le concert`,
    metaDescrPassata: (n, c, d, s, tour) => `${n} a joué à ${c} le ${d}${s ? ` (${s})` : ''}${tour ? `, ${tour}` : ''}. Le concert et les prochaines dates de la tournée en Suisse.`,
  },
  en: {
    artisti: 'Artists',
    h1: (n, c) => `${n} in ${c}`,
    risposta: (n, c, p, q, s, tour, num, tot) => `${n} plays ${c} (${p}) on ${q}${s ? ` at ${s}` : ''}. ${tour ? `Part of the «${tour}»` : 'Part of the tour'}: date ${num} of ${tot}.`,
    sala: 'Venue', citta: 'City', paese: 'Country', tour: 'Tour', stato: 'Status',
    confermata: 'Confirmed', soldOut: 'Sold out', annullata: 'Cancelled', rinviata: 'Postponed',
    biglietti: 'Buy tickets', bigliettiUfficiali: n => `Tickets on the ${n} website`, nessunLink: 'The ticket link for this date is not available yet.',
    diffida: 'Buy only from official channels: tickets bought from private sellers or unauthorised resale sites may not be valid.',
    svizzera: n => `${n} in Switzerland`, nessunaSvizzera: 'No date in Switzerland for now.', altre: n => `More ${n} dates`, tutte: n => `All ${n} dates`,
    faq: 'Frequently asked questions',
    qQuando: (n, c) => `When does ${n} play ${c}?`, qDove: 'Where is the concert?', qBiglietti: 'Where can I buy tickets?', qSvizzera: n => `Does ${n} also play in Switzerland?`,
    aBiglietti: (link, sito, n) => link ? 'Through the official sales channel shown on this page.' : sito ? `On the official ${n} website, which lists the sales channels for each date.` : 'The sales channel is not known yet: we add it as soon as it is published.',
    dettagli: 'Details',
    svolto: 'Concert already held',
    rispostaPassata: (n, c, p, q, s, tour) => `${n} played ${c} (${p}) on ${q}${s ? ` at ${s}` : ''}.${tour ? ` A date of the «${tour}».` : ''}`,
    qQuandoPassata: (n, c) => `When did ${n} play ${c}?`,
    aBigliettiPassata: 'The concert has already taken place: the next dates are on the artist page.',
    prossime: n => `Next ${n} dates`,
    metaTitolo: (n, c, d) => `${n} in ${c}, ${d}: tickets`,
    metaDescr: (n, c, d, s, tour) => `${n} live in ${c} on ${d}${s ? ` (${s})` : ''}${tour ? `, ${tour}` : ''}. Time, venue, official tickets: all dates in Switzerland.`,
    metaTitoloPassata: (n, c, d) => `${n} in ${c}, ${d}: the concert`,
    metaDescrPassata: (n, c, d, s, tour) => `${n} played in ${c} on ${d}${s ? ` (${s})` : ''}${tour ? `, ${tour}` : ''}. The concert and the next tour dates in Switzerland.`,
  },
}

const STATO_SCHEMA: Record<RigaTour['stato'], string> = {
  confermata: 'https://schema.org/EventScheduled', sold_out: 'https://schema.org/EventScheduled',
  annullata: 'https://schema.org/EventCancelled', rinviata: 'https://schema.org/EventPostponed',
}

export function paramsTappa() {
  const l = tutteLeTappe()
  return l.length ? l : [{ slug: 'nessuno', tappa: 'nessuna' }] // export statico: almeno una pagina per rotta
}

const hrefRiga = (slugArtista: string, r: RigaTour, lang: Lang) =>
  r.eventoSlug ? eventoPathL(r.eventoSlug, lang) : artistiPathL(lang, `/${slugArtista}/${slugTappa(r)}`)

export function metadataTappa(slugArtista: string, slugT: string, lang: Lang = 'it'): Metadata {
  const t = tappa(slugArtista, slugT)
  if (!t) return { title: TT[lang].artisti, robots: { index: false } }
  const s = TT[lang], r = t.riga, n = t.artista.nome, c = nomeCittaFiltro(r.citta, lang)
  const title = (t.passata ? s.metaTitoloPassata : s.metaTitolo)(n, c, dataEv(r.data, lang))
  const description = (t.passata ? s.metaDescrPassata : s.metaDescr)(n, c, dataEv(r.data, lang), r.venue || '', r.tour || t.artista.tour?.nome || null)
  const resto = `/${t.artista.slug}/${t.slug}`
  const img = t.artista.foto || undefined
  return {
    title, description,
    keywords: [n, `${n} ${c}`, `${n} ${c} ${r.data.slice(0, 4)}`, r.venue || '', r.tour || '', `${n} tour`].filter(Boolean),
    alternates: alternatesArtisti(lang, resto),
    robots: { index: r.stato !== 'annullata', follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
    openGraph: { title, description, url: artistiUrlL(lang, resto), type: 'website', siteName: 'tuttoItalia.ch', locale: OG_LOCALE[lang], ...(img ? { images: [img] } : {}) },
    twitter: { card: 'summary_large_image', title, description, ...(img ? { images: [img] } : {}) },
  }
}

function Bandiera({ paese }: { paese: string }) {
  const src = bandieraSrc(paese)
  if (!src) return null
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" width={18} height={13} className="w-[18px] h-[13px] flex-none rounded-[2px] object-cover shadow-[0_0_0_1px_rgba(0,0,0,.12)]" />
}

export default function PaginaTappa({ slug, tappa: slugT, lang = 'it' }: { slug: string; tappa: string; lang?: Lang }) {
  const t = tappa(slug, slugT)
  if (!t) notFound()
  const s = TT[lang], r = t.riga, a = t.artista
  const n = a.nome, c = nomeCittaFiltro(r.citta, lang), p = nomePaese(r.paese, lang)
  const quando = `${dataConGiornoEv(r.data, lang)}${oraEv(r.ora, lang)}`
  const tour = r.tour || a.tour?.nome || null
  const url = artistiUrlL(lang, `/${a.slug}/${t.slug}`)
  const svizzera = a.date.filter(x => x.paese === 'Svizzera' && x.stato !== 'annullata')
  // data gia' svolta: al posto delle altre date, le prossime dell'artista
  const altre = (t.passata ? a.date : a.date.filter(x => x !== r && x.paese !== 'Svizzera')).slice(0, 8)
  const linkBiglietti = !t.passata && r.ticketUrl && r.stato !== 'annullata' && r.stato !== 'sold_out' ? r.ticketUrl : null
  const evCal = r.eventoSlug ? eventoBySlug(r.eventoSlug) : undefined
  const prezzo = evCal ? prezzoOfferta(evCal) : null
  const statoTesto =t.passata ? s.svolto : r.stato === 'sold_out' ? s.soldOut : r.stato === 'annullata' ? s.annullata : r.stato === 'rinviata' ? s.rinviata : s.confermata

  const faq = [
    { q: t.passata ? s.qQuandoPassata(n, c) : s.qQuando(n, c), a: `${quando}.` },
    { q: s.qDove, a: [r.venue, c, p].filter(Boolean).join(', ') + '.' },
    { q: s.qBiglietti, a: t.passata ? s.aBigliettiPassata : s.aBiglietti(!!linkBiglietti, !!a.sitoWeb, n) },
    { q: s.qSvizzera(n), a: svizzera.length ? svizzera.map(x => `${dataEv(x.data, lang)}, ${nomeCittaFiltro(x.citta, lang)}${x.venue ? ` (${x.venue})` : ''}`).join('; ') + '.' : s.nessunaSvizzera },
  ]

  const frase = t.passata ? s.rispostaPassata(n, c, p, quando, r.venue || '', tour) : s.risposta(n, c, p, quando, r.venue || '', tour, t.numero, t.totale)
  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'MusicEvent',
      name: `${n}: ${c}`, url, inLanguage: lang,
      startDate: r.ora ? `${r.data}T${r.ora}` : r.data,
      // concerto di una sera: fine = inizio, come nelle schede evento (Search Console «Campo mancante endDate»)
      endDate: r.ora ? `${r.data}T${r.ora}` : r.data,
      eventStatus: STATO_SCHEMA[r.stato], eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      description: frase,
      ...(a.foto ? { image: [a.foto] } : {}),
      location: { '@type': 'Place', name: r.venue || c, address: { '@type': 'PostalAddress', addressLocality: c, addressCountry: ISO_PAESE[r.paese]?.toUpperCase() || p } },
      performer: { '@type': 'MusicGroup', name: n, ...(a.sitoWeb ? { sameAs: [a.sitoWeb] } : {}) },
      ...(tour ? { superEvent: { '@type': 'EventSeries', name: tour } } : {}),
      // offers: valuta del paese e validFrom = giorno in cui la data e' entrata nel gestionale
      // (Search Console «Campo mancante validFrom», 27.10.2026). Senza link l'offerta punta a questa
      // pagina («Campo mancante offers», 29.10.2026). Il prezzo solo se la data ha la scheda nel
      // calendario con un prezzo scritto: meglio niente che inventato. Data annullata: nessuna offerta.
      ...(!t.passata && r.stato !== 'annullata' ? { offers: {
        '@type': 'Offer', url: linkBiglietti || a.sitoWeb || url, priceCurrency: valutaPaese(r.paese),
        ...(prezzo !== null ? { price: prezzo } : {}),
        // availability sempre (Search Console, 02.11.2026): esaurito o in vendita
        availability: r.stato === 'sold_out' ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
        validFrom: r.aggiunta || r.data,
      } } : {}),
      publisher: { '@id': ORG_ID },
      // organizer come nelle schede evento (Search Console «Campo mancante organizer»)
      organizer: { '@type': 'Organization', name: 'Tuttoitalia', url: 'https://www.tuttoitalia.ch' },
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: s.artisti, item: artistiUrlL(lang) },
        { '@type': 'ListItem', position: 2, name: n, item: artistiUrlL(lang, `/${a.slug}`) },
        { '@type': 'ListItem', position: 3, name: `${c}, ${dataEv(r.data, lang)}`, item: url },
      ],
    },
    {
      '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  ]

  return (
    <div className="container-tt pb-16">
      {ld.map((x, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={ldJson(x)} />)}
      <nav aria-label="Breadcrumb" className="mt-4 font-sans text-[13px] text-meta flex flex-wrap gap-1.5">
        <Link href={artistiPathL(lang)} className="hover:text-ink">{s.artisti}</Link><span aria-hidden>›</span>
        <Link href={artistiPathL(lang, `/${a.slug}`)} className="hover:text-ink">{n}</Link><span aria-hidden>›</span>
        <span className="text-ink">{c}</span>
      </nav>

      <div className="mt-6 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)] gap-10 items-start">
        <div className="min-w-0 space-y-8">
          <header>
            {tour && <p className="font-sans font-bold text-[12px] tracking-[.12em] uppercase text-primary">{tour}</p>}
            <h1 className="mt-2 font-cooper font-bold text-ink text-[32px] sm:text-[44px] leading-[1.05] tracking-[-.02em]">{s.h1(n, c)}</h1>
            <p className="mt-3 font-sans text-[18px] leading-7 text-corpo">{quando}{r.venue ? ` · ${r.venue}` : ''}</p>
          </header>

          {/* risposta diretta: la frase che Google e le AI possono citare cosi' com'e' */}
          <p className="font-sans text-[17px] leading-[28px] text-ink">{frase}</p>

          <section aria-labelledby="tappa-faq" className="rounded-2xl border border-line bg-card overflow-hidden">
            <h2 id="tappa-faq" className="px-5 pt-5 font-sans font-extrabold text-[20px] text-ink">{s.faq}</h2>
            <dl className="divide-y divide-line mt-3">
              {faq.map(f => (
                <div key={f.q} className="px-5 py-4">
                  <dt className="font-sans font-bold text-[16px] text-ink">{f.q}</dt>
                  <dd className="mt-1 font-sans text-[15px] leading-6 text-corpo">{f.a}</dd>
                </div>
              ))}
            </dl>
          </section>

          {altre.length > 0 && (
            <section aria-labelledby="tappa-altre">
              <div className="bordered-title"><h2 id="tappa-altre" className="bt-heading">{t.passata ? s.prossime(n) : s.altre(n)}</h2></div>
              <ul className="divide-y divide-line border-y border-line">
                {altre.map(x => (
                  <li key={`${x.data}-${x.citta}`}>
                    <Link href={hrefRiga(a.slug, x, lang)} className="flex flex-wrap items-center justify-between gap-2 py-3 font-sans text-[15px] hover:text-primary">
                      <span><b className="text-ink">{nomeCittaFiltro(x.citta, lang)}</b> <span className="text-corpo">· {x.venue || ''}</span></span>
                      <span className="text-meta">{dataEv(x.data, lang)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href={`${artistiPathL(lang, `/${a.slug}`)}#date`} className="mt-4 inline-block font-sans font-bold text-[15px] text-ink underline underline-offset-4 hover:text-primary">{s.tutte(n)}</Link>
            </section>
          )}
        </div>

        <aside className="min-w-0 space-y-5 lg:sticky lg:top-[calc(var(--hdr-h,80px)+16px)]">
          <div className="rounded-2xl border border-line bg-card p-5 space-y-4">
            <div className="flex items-center gap-3">
              <span className="ev-cerchio" aria-hidden><IcBiglietto /></span>
              <p className="font-sans font-extrabold text-[18px] leading-6 text-ink">{statoTesto}</p>
            </div>
            <RigaDataEvento e={{ date: r.data, doors: null, time: r.ora } as unknown as Evento} lang={lang} />
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 font-sans text-[15px]">
              {r.venue && <><dt className="text-meta">{s.sala}</dt><dd className="text-ink font-semibold">{r.venue}</dd></>}
              <dt className="text-meta">{s.citta}</dt><dd className="text-ink font-semibold inline-flex items-center gap-1.5"><IcPin size={15} />{c}</dd>
              {r.paese && <><dt className="text-meta">{s.paese}</dt><dd className="text-ink inline-flex items-center gap-1.5"><Bandiera paese={r.paese} />{p}</dd></>}
              {tour && <><dt className="text-meta">{s.tour}</dt><dd className="text-ink">{tour}</dd></>}
            </dl>
            {linkBiglietti ? (
              <a href={linkBiglietti} target="_blank" rel="noopener noreferrer nofollow" {...attrBiglietti(evCal?.id, 1, 'tappa')}
                className="flex items-center justify-center gap-2 h-[52px] px-5 rounded-full bg-[#0a7343] text-white font-sans font-extrabold text-[16px] hover:bg-[#085c36]">{s.biglietti} <IcEsterno size={16} /></a>
            ) : t.passata ? (
              <Link href={`${artistiPathL(lang, `/${a.slug}`)}#date`}
                className="flex items-center justify-center gap-2 h-[52px] px-5 rounded-full bg-ink text-[rgb(var(--bg))] font-sans font-extrabold text-[15px] hover:bg-black dark:hover:bg-white">{s.prossime(n)}</Link>
            ) : a.sitoWeb && r.stato !== 'annullata' ? (
              <a href={a.sitoWeb} target="_blank" rel="noopener noreferrer nofollow"
                className="flex items-center justify-center gap-2 h-[52px] px-5 rounded-full border border-ink text-ink font-sans font-extrabold text-[15px] hover:bg-ink hover:text-[rgb(var(--bg))]">{s.bigliettiUfficiali(n)} <IcEsterno size={16} /></a>
            ) : (
              <p className="font-sans text-[14px] text-corpo">{s.nessunLink}</p>
            )}
            {!t.passata && <p className="font-sans text-[13px] leading-5 text-meta border-t border-line pt-3">{s.diffida}</p>}
          </div>

          <div className="rounded-2xl border border-line bg-card p-5">
            <h2 className="font-sans font-extrabold text-[17px] text-ink">{s.svizzera(n)}</h2>
            {svizzera.length ? (
              <ul className="mt-2 space-y-2">
                {svizzera.map(x => (
                  <li key={`${x.data}-${x.citta}`}>
                    <Link href={hrefRiga(a.slug, x, lang)} className="flex justify-between gap-3 font-sans text-[15px] hover:text-primary">
                      <span><b className="text-ink">{nomeCittaFiltro(x.citta, lang)}</b>{x.venue ? <span className="text-corpo"> · {x.venue}</span> : null}</span>
                      <span className="text-meta whitespace-nowrap">{dataEv(x.data, lang)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : <p className="mt-2 font-sans text-[14px] text-corpo">{s.nessunaSvizzera}</p>}
          </div>
        </aside>
      </div>
    </div>
  )
}
