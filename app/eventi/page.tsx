import type { Metadata } from 'next'
import { tuttiEventi, eventoUrl, EVENTI_BASE } from '@/lib/eventi'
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
    <>
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonld).replace(/</g, '\\u003c') }} />
      <EventiCalendario eventi={eventi} />
    </>
  )
}
