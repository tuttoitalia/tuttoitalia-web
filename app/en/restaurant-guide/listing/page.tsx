import type { Metadata } from 'next'
import IscrizioneGuida from '@/components/rubrica/IscrizioneGuida'

// Pagina di iscrizione dei ristoranti (link personale ?t=<token> nelle mail): fuori dai motori di ricerca.
export const metadata: Metadata = { title: 'Listing in the tuttoItalia in tavola restaurant guide', robots: { index: false, follow: false } }

export default function Page() { return <IscrizioneGuida lang="en" /> }
