// Eventi per categoria (en). Pagina vera: components/eventi/HubEventi.tsx.
import type { Metadata } from 'next'
import HubEventi, { metadataHub, paramsHub } from '@/components/eventi/HubEventi'

export function generateStaticParams() {
  return paramsHub('categoria')
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  return metadataHub('categoria', slug, 'en')
}

export default async function Pagina({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <HubEventi tipo="categoria" slug={slug} lang="en" />
}
