import type { Metadata } from 'next'
import { PaginaAnno, anniParams, metaAnno } from '../PaginaArchivio'

export const dynamicParams = false

export function generateStaticParams() {
  return anniParams('it')
}

export async function generateMetadata({ params }: { params: Promise<{ anno: string }> }): Promise<Metadata> {
  const { anno } = await params
  return metaAnno('it', anno)
}

export default async function ArchivioAnnoPage({ params }: { params: Promise<{ anno: string }> }) {
  const { anno } = await params
  return <PaginaAnno lang="it" anno={anno} />
}
