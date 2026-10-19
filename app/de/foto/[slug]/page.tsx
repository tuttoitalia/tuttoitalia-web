// Galleria fotografica (de). Pagina vera: components/foto/PaginaGalleria.tsx (vale per tutte le lingue).
import PaginaGalleria, { metadataGalleria, paramsGalleria } from '@/components/foto/PaginaGalleria'

export function generateStaticParams() {
  return paramsGalleria('de')
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return metadataGalleria('de', slug)
}

export default async function Pagina({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <PaginaGalleria lang="de" slug={slug} />
}
