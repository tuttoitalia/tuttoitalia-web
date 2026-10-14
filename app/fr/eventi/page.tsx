// Calendario degli eventi in francese. Pagina vera: components/eventi/CalendarioEventi.tsx.
import CalendarioEventi, { metadataCalendario } from '@/components/eventi/CalendarioEventi'

export const metadata = metadataCalendario('fr')

export default function Pagina() {
  return <CalendarioEventi lang="fr" />
}
