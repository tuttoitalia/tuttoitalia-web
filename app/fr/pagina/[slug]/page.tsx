// Pagina creata nella Regia del sito (fr). Pagina vera: components/PaginaNuova.tsx (vale per tutte le lingue).
import PaginaNuova, { metadataPaginaNuova, paramsPaginaNuova } from '@/components/PaginaNuova'

export function generateStaticParams() {
  return paramsPaginaNuova()
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return metadataPaginaNuova('fr', slug)
}

export default async function Pagina({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <PaginaNuova lang="fr" slug={slug} />
}
