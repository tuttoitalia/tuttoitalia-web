import type { Metadata } from 'next'
import SegnalaEvento from '@/components/SegnalaEvento'
import { eventiPerControllo } from '@/lib/eventi-controllo'

export const metadata: Metadata = {
  title: 'Report an event and win 2 tickets',
  description: 'Do you know an Italian event in Switzerland that is not yet in the tuttoItalia calendar? Report it: if you are the first, you win 2 complimentary tickets.',
  alternates: {
    canonical: 'https://www.tuttoitalia.ch/en/segnala-evento',
    languages: { it: 'https://www.tuttoitalia.ch/segnala-evento', de: 'https://www.tuttoitalia.ch/de/segnala-evento', fr: 'https://www.tuttoitalia.ch/fr/segnala-evento', en: 'https://www.tuttoitalia.ch/en/segnala-evento' },
  },
}

export default function Page() { return <SegnalaEvento eventi={eventiPerControllo()} /> }
