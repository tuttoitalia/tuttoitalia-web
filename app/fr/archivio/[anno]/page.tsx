import type { Metadata } from 'next'
import { PaginaAnno, anniParams, metaAnno } from '@/app/archivio/PaginaArchivio'

// Solo gli anni con almeno un articolo in questa lingua.
export const dynamicParams = false

export function generateStaticParams() {
  return anniParams('fr')
}

export async function generateMetadata({ params }: { params: Promise<{ anno: string }> }): Promise<Metadata> {
  const { anno } = await params
  return metaAnno('fr', anno)
}

export default async function Page({ params }: { params: Promise<{ anno: string }> }) {
  const { anno } = await params
  return <PaginaAnno lang="fr" anno={anno} />
}
