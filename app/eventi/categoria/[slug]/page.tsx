import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { EVENTI_BASE } from '@/lib/eventi'
import {
  tuttiHub, hubBySlug, eventiDelHub, hubUrl, metaTitoloHub, descrizioneHub, titoloHub,
} from '@/lib/eventi-hub'
import EventiHubPagina from '@/components/EventiHubPagina'

const TIPO = 'categoria' as const

export function generateStaticParams() {
  return tuttiHub(TIPO).map(h => ({ slug: h.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const hub = hubBySlug(TIPO, slug)
  if (!hub) return { title: 'Eventi' }
  const title = metaTitoloHub(hub)
  const description = descrizioneHub(hub)
  const vuoto = eventiDelHub(hub).length === 0
  return {
    title,
    description,
    keywords: [titoloHub(hub), hub.nome, 'eventi italiani', 'calendario eventi', 'biglietti', 'comunità italiana'],
    alternates: { canonical: hubUrl(hub) },
    // Una pagina senza date in programma non ha niente da offrire a chi arriva
    // da Google: resta online (niente 404 su URL già indicizzati) ma fuori dall'indice.
    robots: vuoto
      ? { index: false, follow: true }
      : { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
    openGraph: {
      title, description, url: hubUrl(hub), type: 'website', siteName: 'TuttoItalia', locale: 'it_IT',
      images: [`${EVENTI_BASE}/eventi-svizzera.jpg`],
    },
    twitter: { card: 'summary_large_image', title, description, images: [`${EVENTI_BASE}/eventi-svizzera.jpg`] },
  }
}

export default async function Pagina({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const hub = hubBySlug(TIPO, slug)
  if (!hub) notFound()
  return <EventiHubPagina hub={hub} />
}
