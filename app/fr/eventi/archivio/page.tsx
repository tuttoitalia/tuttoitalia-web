// Archivio eventi (fr). Pagina vera: components/eventi/ArchivioEventi.tsx.
import ArchivioEventi, { metadataArchivio } from '@/components/eventi/ArchivioEventi'

export const metadata = metadataArchivio('fr')

export default function Pagina() {
  return <ArchivioEventi lang="fr" />
}
