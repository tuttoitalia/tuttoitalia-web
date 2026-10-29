import type { Metadata } from 'next'
import SegnalaEvento from '@/components/SegnalaEvento'
import { eventiPerControllo } from '@/lib/eventi-controllo'

export const metadata: Metadata = {
  title: 'Signalez un événement et gagnez 2 billets',
  description: 'Vous connaissez un événement italien en Suisse absent du calendrier de tuttoItalia? Signalez-le: si vous êtes le premier, vous gagnez 2 billets gratuits.',
  alternates: {
    canonical: 'https://www.tuttoitalia.ch/fr/segnala-evento',
    languages: { it: 'https://www.tuttoitalia.ch/segnala-evento', de: 'https://www.tuttoitalia.ch/de/segnala-evento', fr: 'https://www.tuttoitalia.ch/fr/segnala-evento', en: 'https://www.tuttoitalia.ch/en/segnala-evento' },
  },
}

export default function Page() { return <SegnalaEvento eventi={eventiPerControllo()} /> }
