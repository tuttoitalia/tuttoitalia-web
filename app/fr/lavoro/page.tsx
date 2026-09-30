import type { Metadata } from 'next'
import Bacheca from '@/components/lavoro/Bacheca'
import { offerteLista } from '@/lib/lavoro-dati'

const B = 'https://www.tuttoitalia.ch'
const HREF = { 'it-CH': `${B}/lavoro`, 'de-CH': `${B}/de/lavoro`, 'fr-CH': `${B}/fr/lavoro`, 'en': `${B}/en/lavoro`, 'x-default': `${B}/lavoro` }

export const metadata: Metadata = {
  title: 'Emploi en Suisse pour les italophones',
  description: "Offres d'emploi en Suisse pour les italophones : restauration, vente, construction, santé et plus. Gratuit, candidature en quelques clics.",
  alternates: { canonical: `${B}/fr/lavoro`, languages: HREF },
}

export default function Page() { return <Bacheca lang="fr" iniziali={offerteLista()} /> }
