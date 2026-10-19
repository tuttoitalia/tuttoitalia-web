// Galleria fotografica (it). Pagina vera: components/foto/PaginaGalleria.tsx (vale per tutte le lingue).
import PaginaGalleria, { metadataGalleria, paramsGalleria } from '@/components/foto/PaginaGalleria'

export function generateStaticParams() {
  return paramsGalleria('it')
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return metadataGalleria('it', slug)
}

export default async function Pagina({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <PaginaGalleria lang="it" slug={slug} />
}
