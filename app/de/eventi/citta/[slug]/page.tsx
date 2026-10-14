// Eventi per città (de). Pagina vera: components/eventi/HubEventi.tsx.
import type { Metadata } from 'next'
import HubEventi, { metadataHub, paramsHub } from '@/components/eventi/HubEventi'

export function generateStaticParams() {
  return paramsHub('citta')
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  return metadataHub('citta', slug, 'de')
}

export default async function Pagina({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <HubEventi tipo="citta" slug={slug} lang="de" />
}
