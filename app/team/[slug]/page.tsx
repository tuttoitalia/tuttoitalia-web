import AutorePagina, { metadataAutore, paramsAutori } from '@/components/AutorePagina'

export function generateStaticParams() { return paramsAutori() }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  return metadataAutore((await params).slug, 'it')
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <AutorePagina slug={(await params).slug} lang="it" />
}
