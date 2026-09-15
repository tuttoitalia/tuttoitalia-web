import type { Metadata } from 'next'
import Contatti, { CONTATTI_TITOLO } from '@/components/Contatti'

const B = 'https://www.tuttoitalia.ch'
const HREF = { 'it-CH': `${B}/contatti`, 'de-CH': `${B}/de/contatti`, 'fr-CH': `${B}/fr/contatti`, 'en': `${B}/en/contatti`, 'x-default': `${B}/contatti` }

export const metadata: Metadata = {
  title: CONTATTI_TITOLO.fr,
  description: 'Écrivez à tuttoItalia.ch : questions, demandes d’interview ou signalement de votre événement en Suisse. Tuttoitalia GmbH, Zurich.',
  alternates: { canonical: `${B}/fr/contatti`, languages: HREF },
}

export default function Page() { return <Contatti lang="fr" /> }
