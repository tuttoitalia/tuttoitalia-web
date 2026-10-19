// Elenco dei concorsi (fr). Pagina vera: components/concorsi/ElencoConcorsi.tsx (vale per tutte le lingue).
import ElencoConcorsi, { metadataElencoConcorsi } from '@/components/concorsi/ElencoConcorsi'

export const metadata = metadataElencoConcorsi('fr')

export default function Pagina() {
  return <ElencoConcorsi lang="fr" />
}
