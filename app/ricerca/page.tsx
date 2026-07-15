import type { Metadata } from 'next'
import RicercaClient from './RicercaClient'

export const metadata: Metadata = {
  title: 'Ricerca',
  robots: { index: false },
}

export default function RicercaPage() {
  return <RicercaClient />
}
