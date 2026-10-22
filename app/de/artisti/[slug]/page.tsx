// Pagina di un artista (de). Pagina vera: components/artisti/PaginaArtista.tsx (vale per tutte le lingue).
import type { Metadata } from 'next'
import PaginaArtista, { metadataArtista, paramsArtista } from '@/components/artisti/PaginaArtista'

export function generateStaticParams() {
  return paramsArtista()
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  return metadataArtista(slug, 'de')
}

export default async function Pagina({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <PaginaArtista slug={slug} lang="de" />
}
