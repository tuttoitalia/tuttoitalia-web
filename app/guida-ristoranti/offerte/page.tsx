import type { Metadata } from 'next'
import OfferteGuida from '@/components/rubrica/OfferteGuida'

// Pagina «Mehr Infos» delle offerte della guida (link dalla pagina di iscrizione, ?t=<token>): fuori dai motori di ricerca.
export const metadata: Metadata = { title: 'Offerte della guida tuttoItalia in tavola', robots: { index: false, follow: false } }

export default function Page() { return <OfferteGuida lang="it" /> }
