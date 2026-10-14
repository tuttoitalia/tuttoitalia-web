// Calendario degli eventi in inglese. Pagina vera: components/eventi/CalendarioEventi.tsx.
import CalendarioEventi, { metadataCalendario } from '@/components/eventi/CalendarioEventi'

export const metadata = metadataCalendario('en')

export default function Pagina() {
  return <CalendarioEventi lang="en" />
}
