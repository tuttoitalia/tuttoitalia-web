import type { Metadata } from 'next'
import SegnalaEvento from '@/components/SegnalaEvento'
import { eventiPerControllo } from '@/lib/eventi-controllo'

export const metadata: Metadata = {
  title: 'Event melden und 2 Tickets gewinnen',
  description: 'Kennst du ein italienisches Event in der Schweiz, das noch nicht im Kalender von tuttoItalia steht? Melde es: Bist du der Erste, gewinnst du 2 Freikarten.',
  alternates: {
    canonical: 'https://www.tuttoitalia.ch/de/segnala-evento',
    languages: { it: 'https://www.tuttoitalia.ch/segnala-evento', de: 'https://www.tuttoitalia.ch/de/segnala-evento', fr: 'https://www.tuttoitalia.ch/fr/segnala-evento', en: 'https://www.tuttoitalia.ch/en/segnala-evento' },
  },
}

export default function Page() { return <SegnalaEvento eventi={eventiPerControllo()} /> }
