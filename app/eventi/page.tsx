// Calendario degli eventi in italiano. Pagina vera: components/eventi/CalendarioEventi.tsx (vale per tutte le lingue).
import CalendarioEventi, { metadataCalendario } from '@/components/eventi/CalendarioEventi'

export const metadata = metadataCalendario('it')

export default function Pagina() {
  return <CalendarioEventi lang="it" />
}
