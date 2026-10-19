// Elenco dei concorsi (de). Pagina vera: components/concorsi/ElencoConcorsi.tsx (vale per tutte le lingue).
import ElencoConcorsi, { metadataElencoConcorsi } from '@/components/concorsi/ElencoConcorsi'

export const metadata = metadataElencoConcorsi('de')

export default function Pagina() {
  return <ElencoConcorsi lang="de" />
}
