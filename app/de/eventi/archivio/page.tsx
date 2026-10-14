// Archivio eventi (de). Pagina vera: components/eventi/ArchivioEventi.tsx.
import ArchivioEventi, { metadataArchivio } from '@/components/eventi/ArchivioEventi'

export const metadata = metadataArchivio('de')

export default function Pagina() {
  return <ArchivioEventi lang="de" />
}
