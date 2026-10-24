// Pagina di una data del tour (de). Pagina vera: components/artisti/PaginaTappa.tsx (vale per tutte le lingue).
import type { Metadata } from 'next'
import PaginaTappa, { metadataTappa, paramsTappa } from '@/components/artisti/PaginaTappa'

export function generateStaticParams() {
  return paramsTappa()
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string; tappa: string }> }): Promise<Metadata> {
  const { slug, tappa } = await params
  return metadataTappa(slug, tappa, 'de')
}

export default async function Pagina({ params }: { params: Promise<{ slug: string; tappa: string }> }) {
  const { slug, tappa } = await params
  return <PaginaTappa slug={slug} tappa={tappa} lang="de" />
}
