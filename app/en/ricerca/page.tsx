import type { Metadata } from 'next'
import RicercaClient from '@/app/ricerca/RicercaClient'

// Ricerca in inglese: sotto /en/ricerca, così RicercaClient rileva la lingua dal
// percorso e mostra interfaccia e risultati in inglese (solo articoli l === 'en').
export const metadata: Metadata = {
  title: 'Search',
  robots: { index: false },
}

export default function RicercaEnPage() {
  return <RicercaClient />
}
