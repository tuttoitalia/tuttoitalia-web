import type { Metadata } from 'next'
import PaginaOfferta, { metadataOfferta, parametriOfferte } from '@/components/lavoro/PaginaOfferta'

// Offerta di lavoro, versione italiana: vedi components/lavoro/PaginaOfferta.tsx.
export const dynamicParams = false
export function generateStaticParams() { return parametriOfferte() }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  return metadataOfferta((await params).slug, 'it')
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <PaginaOfferta slug={(await params).slug} lang="it" />
}
