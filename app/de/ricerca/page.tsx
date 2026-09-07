import type { Metadata } from 'next'
import RicercaClient from '@/app/ricerca/RicercaClient'

// Ricerca in tedesco: stessa pagina (Chiedi a Tuttoitalia + ricerca articoli),
// ma sotto /de/ricerca così RicercaClient rileva la lingua dal percorso e mostra
// interfaccia e risultati in tedesco (solo articoli con l === 'de').
export const metadata: Metadata = {
  title: 'Suche',
  robots: { index: false },
}

export default function RicercaDePage() {
  return <RicercaClient />
}
