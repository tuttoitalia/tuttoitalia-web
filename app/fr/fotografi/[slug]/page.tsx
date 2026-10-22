// Pagina di un fotografo (fr). Pagina vera: components/fotografi/PaginaFotografo.tsx (vale per tutte le lingue).
import PaginaFotografo, { metadataFotografo, paramsFotografo } from '@/components/fotografi/PaginaFotografo'

export function generateStaticParams() {
  return paramsFotografo()
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return metadataFotografo('fr', slug)
}

export default async function Pagina({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <PaginaFotografo lang="fr" slug={slug} />
}
