// Calendario degli eventi in tedesco. Pagina vera: components/eventi/CalendarioEventi.tsx.
import CalendarioEventi, { metadataCalendario } from '@/components/eventi/CalendarioEventi'

export const metadata = metadataCalendario('de')

export default function Pagina() {
  return <CalendarioEventi lang="de" />
}
