// Pagina di un concorso (fr). Pagina vera: components/concorsi/SchedaConcorso.tsx (vale per tutte le lingue).
import type { Metadata } from 'next'
import SchedaConcorso, { metadataSchedaConcorso, paramsSchedaConcorso } from '@/components/concorsi/SchedaConcorso'

export const dynamicParams = false
export function generateStaticParams() {
  return paramsSchedaConcorso()
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  return metadataSchedaConcorso(slug, 'fr')
}

export default async function Pagina({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <SchedaConcorso slug={slug} lang="fr" />
}
