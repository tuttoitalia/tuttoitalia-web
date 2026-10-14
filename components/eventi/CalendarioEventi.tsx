import type { Metadata } from 'next'
import Link from 'next/link'
import { tuttiEventi, eventoUrl, eventiArchivio, eventoInLingua, EVENTI_BASE } from '@/lib/eventi'
import { tuttiHub, hubPath, titoloHub, eventiDelHub, type HubTipo } from '@/lib/eventi-hub'
import type { Lang } from '@/lib/i18n'
import { TE, OG_LOCALE, alternatesEventi, eventiPathL, eventiUrlL, eventoUrlL } from '@/lib/eventi-i18n'
import EventiCalendario from '@/components/EventiCalendario'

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

export function metadataCalendario(lang: Lang = 'it'): Metadata {
  const m = META[lang]
  return {
    title: m.title,
    description: m.desc,
    keywords: m.keywords,
    alternates: alternatesEventi(lang),
    robots: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
    openGraph: {
      title: m.og, description: m.desc,
      url: eventiUrlL(lang), type: 'website', siteName: 'TuttoItalia', locale: OG_LOCALE[lang],
      images: [`${EVENTI_BASE}/eventi-svizzera.jpg`],
    },
    twitter: { card: 'summary_large_image', title: m.og, description: m.desc, images: [`${EVENTI_BASE}/eventi-svizzera.jpg`] },
  }
}

export default function CalendarioEventi({ lang = 'it' }: { lang?: Lang }) {
  const eventi = tuttiEventi().map(e => eventoInLingua(e, lang))
  const m = META[lang]

  const jsonld = [
    {
      '@context': 'https://schema.org', '@type': 'CollectionPage',
      name: m.title, description: m.desc, url: eventiUrlL(lang), inLanguage: lang,
      isPartOf: { '@type': 'WebSite', name: 'TuttoItalia', url: 'https://www.tuttoitalia.ch' },
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'TuttoItalia', item: 'https://www.tuttoitalia.ch' },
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
      <EventiCalendario eventi={eventi} lang={lang} />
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
  if (!sezioni.length && !archivio.length) return null

  return (
    <div className="container-tt mt-14 mb-10">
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
