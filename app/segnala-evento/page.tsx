import type { Metadata } from 'next'
import SegnalaEvento from '@/components/SegnalaEvento'
import { eventiPerControllo } from '@/lib/eventi-controllo'

// Segnala un evento e vinci 2 biglietti: modulo e stato delle segnalazioni del membro
// (components/SegnalaEvento.tsx, dati da my.tuttoitalia.ch/api/pubblico/segnalazioni).
export const metadata: Metadata = {
  title: 'Segnala un evento che manca e se sei il primo vinci 2 biglietti',
  description: 'Conosci un evento italiano in Svizzera che non è ancora nel calendario di tuttoItalia? Segnalalo: se sei il primo vinci 2 biglietti omaggio.',
  alternates: {
    canonical: 'https://www.tuttoitalia.ch/segnala-evento',
    languages: { it: 'https://www.tuttoitalia.ch/segnala-evento', de: 'https://www.tuttoitalia.ch/de/segnala-evento', fr: 'https://www.tuttoitalia.ch/fr/segnala-evento', en: 'https://www.tuttoitalia.ch/en/segnala-evento' },
  },
}

export default function Page() { return <SegnalaEvento eventi={eventiPerControllo()} /> }
