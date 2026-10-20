import type { Metadata } from 'next'
import { LAVORO_PUBBLICO } from '@/lib/lavoro-lancio'
import Bacheca from '@/components/lavoro/Bacheca'
import { offerteLista } from '@/lib/lavoro-dati'

const B = 'https://www.tuttoitalia.ch'
const HREF = { 'it-CH': `${B}/lavoro`, 'de-CH': `${B}/de/lavoro`, 'fr-CH': `${B}/fr/lavoro`, 'en': `${B}/en/lavoro`, 'x-default': `${B}/lavoro` }

export const metadata: Metadata = {
  title: 'Jobs in der Schweiz für Italienischsprachige',
  description: 'Stellenangebote in der Schweiz für Italienischsprachige: Gastronomie, Verkauf, Bau, Pflege und mehr. Kostenlos, Bewerbung in wenigen Klicks.',
  alternates: { canonical: `${B}/de/lavoro`, languages: HREF },
  ...(LAVORO_PUBBLICO ? {} : { robots: { index: false } }),
}

export default function Page() { return <Bacheca lang="de" iniziali={offerteLista('de')} /> }
