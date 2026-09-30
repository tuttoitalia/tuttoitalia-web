import type { Metadata } from 'next'
import Link from 'next/link'
import { tuttiEventi, eventoUrl, EVENTI_BASE } from '@/lib/eventi'
import { tuttiHub, hubPath, titoloHub, eventiDelHub, type HubTipo } from '@/lib/eventi-hub'
import { eventiArchivio } from '@/lib/eventi'
import EventiCalendario from '@/components/EventiCalendario'

const TITLE = 'Eventi italiani in Svizzera — concerti, spettacoli e feste'
const DESC = 'Il calendario degli eventi italiani in Svizzera: concerti, opera, teatro, festival e feste delle associazioni. Date, luoghi e biglietti, sempre aggiornati.'

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  keywords: ['eventi italiani in Svizzera', 'concerti italiani Svizzera', 'calendario eventi italiani', 'spettacoli italiani Svizzera', 'biglietti eventi', 'comunità italiana Svizzera'],
  alternates: { canonical: `${EVENTI_BASE}/eventi/` },
  robots: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
  openGraph: {
    title: 'Eventi italiani in Svizzera', description: DESC,
    url: `${EVENTI_BASE}/eventi/`, type: 'website', siteName: 'TuttoItalia', locale: 'it_IT',
    images: [`${EVENTI_BASE}/eventi-svizzera.jpg`],
  },
  twitter: { card: 'summary_large_image', title: 'Eventi italiani in Svizzera', description: DESC, images: [`${EVENTI_BASE}/eventi-svizzera.jpg`] },
}

export default function EventiPage() {
  const eventi = tuttiEventi()

  const jsonld = [
    {
      '@context': 'https://schema.org', '@type': 'CollectionPage',
      name: TITLE, description: DESC, url: `${EVENTI_BASE}/eventi/`, inLanguage: 'it',
      isPartOf: { '@type': 'WebSite', name: 'TuttoItalia', url: 'https://www.tuttoitalia.ch' },
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'TuttoItalia', item: 'https://www.tuttoitalia.ch' },
        { '@type': 'ListItem', position: 2, name: 'Eventi italiani in Svizzera', item: `${EVENTI_BASE}/eventi/` },
      ],
    },
    {
      '@context': 'https://schema.org', '@type': 'ItemList', name: TITLE,
      itemListElement: eventi.slice(0, 100).map((e, i) => ({
        '@type': 'ListItem', position: i + 1, url: eventoUrl(e.slug), name: e.title,
      })),
    },
  ]

  return (
    <div className="eventi-sistema">
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonld).replace(/</g, '\\u003c') }} />
      <EventiCalendario eventi={eventi} archivio={eventiArchivio().map(e => ({ ...e, description: null }))} />
      <IndiceHub />
    </div>
  )
}

// I filtri del calendario vivono nel JavaScript del componente client: comodi per
// chi legge, invisibili per chi indicizza. Questo indice è HTML normale, statico:
// è la strada che porta i motori (e i lettori senza JS) alle pagine per città,
// categoria e paese.
const SEZIONI: { tipo: HubTipo; titolo: string }[] = [
  { tipo: 'citta', titolo: 'Eventi italiani città per città' },
  { tipo: 'categoria', titolo: 'Eventi italiani per categoria' },
  { tipo: 'paese', titolo: 'Eventi italiani paese per paese' },
]

function IndiceHub() {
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
          <div className="bordered-title"><h2 className="bt-heading">Eventi già svolti</h2></div>
          <Link href="/eventi/archivio/"
            className="font-sans text-[14px] border border-line rounded-full px-4 py-2 text-ink hover:border-[#0a7343] hover:text-[#0a7343] transition-colors inline-block">
            Archivio eventi<span className="text-corpo/60 ml-1.5">{archivio.length}</span>
          </Link>
        </section>
      )}
      {sezioni.map(s => (
        <section key={s.tipo} className="mb-10">
          <div className="bordered-title"><h2 className="bt-heading">{s.titolo}</h2></div>
          <div className="flex flex-wrap gap-2">
            {s.hubs.map(h => (
              <Link key={h.slug} href={hubPath(h)}
                className="font-sans text-[14px] border border-line rounded-full px-4 py-2 text-ink hover:border-[#0a7343] hover:text-[#0a7343] transition-colors">
                {titoloHub(h)}
                <span className="text-corpo/60 ml-1.5">{eventiDelHub(h).length}</span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
