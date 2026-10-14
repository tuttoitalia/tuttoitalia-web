// Archivio eventi (it). Pagina vera: components/eventi/ArchivioEventi.tsx.
import ArchivioEventi, { metadataArchivio } from '@/components/eventi/ArchivioEventi'

export const metadata = metadataArchivio('it')

export default function Pagina() {
  return <ArchivioEventi lang="it" />
}
