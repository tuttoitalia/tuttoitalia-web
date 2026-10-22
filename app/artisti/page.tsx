// Elenco degli artisti (it). Pagina vera: components/artisti/ElencoArtisti.tsx (vale per tutte le lingue).
import ElencoArtisti, { metadataElencoArtisti } from '@/components/artisti/ElencoArtisti'

export const metadata = metadataElencoArtisti('it')

export default function Pagina() {
  return <ElencoArtisti lang="it" />
}
