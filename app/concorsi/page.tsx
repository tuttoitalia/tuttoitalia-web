// Elenco dei concorsi (it). Pagina vera: components/concorsi/ElencoConcorsi.tsx (vale per tutte le lingue).
import ElencoConcorsi, { metadataElencoConcorsi } from '@/components/concorsi/ElencoConcorsi'

export const metadata = metadataElencoConcorsi('it')

export default function Pagina() {
  return <ElencoConcorsi lang="it" />
}
