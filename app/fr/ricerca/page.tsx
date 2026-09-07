import type { Metadata } from 'next'
import RicercaClient from '@/app/ricerca/RicercaClient'

// Ricerca in francese: sotto /fr/ricerca, così RicercaClient rileva la lingua dal
// percorso e mostra interfaccia e risultati in francese (solo articoli l === 'fr').
export const metadata: Metadata = {
  title: 'Recherche',
  robots: { index: false },
}

export default function RicercaFrPage() {
  return <RicercaClient />
}
