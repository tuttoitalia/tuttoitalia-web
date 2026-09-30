import type { Metadata } from 'next'
import Dettaglio from '@/components/lavoro/Dettaglio'

// Offerte arrivate dopo l'ultimo build (o link dalle email): si caricano dall'API per id.
// Non indicizzata: per Google conta la pagina statica /lavoro/<slug>.
export const metadata: Metadata = { title: "Offre d'emploi", robots: { index: false } }

export default function Page() { return <Dettaglio lang="fr" iniziale={null} /> }
