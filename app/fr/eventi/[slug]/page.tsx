// Scheda evento (fr). Pagina vera: components/eventi/SchedaEvento.tsx (vale per tutte le lingue).
import type { Metadata } from 'next'
import SchedaEvento, { metadataSchedaEvento, paramsSchedaEvento } from '@/components/eventi/SchedaEvento'

export function generateStaticParams() {
  return paramsSchedaEvento('fr')
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  return metadataSchedaEvento(slug, 'fr')
}

export default async function Pagina({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <SchedaEvento slug={slug} lang="fr" />
}
