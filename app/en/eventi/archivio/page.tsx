// Archivio eventi (en). Pagina vera: components/eventi/ArchivioEventi.tsx.
import ArchivioEventi, { metadataArchivio } from '@/components/eventi/ArchivioEventi'

export const metadata = metadataArchivio('en')

export default function Pagina() {
  return <ArchivioEventi lang="en" />
}
