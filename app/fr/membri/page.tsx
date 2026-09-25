import type { Metadata } from 'next'
import Membri from '@/components/Membri'

const B = 'https://www.tuttoitalia.ch'
const HREF = { 'it-CH': `${B}/membri`, 'de-CH': `${B}/de/membri`, 'fr-CH': `${B}/fr/membri`, 'en': `${B}/en/membri`, 'x-default': `${B}/membri` }

export const metadata: Metadata = {
  title: 'Inscrivez-vous sur tuttoItalia.ch',
  description: 'Inscription gratuite sur tuttoItalia.ch : concours, newsletter, articles enregistrés, commentaires et bientôt rencontres, emploi, petites annonces et immobilier pour les Italiens en Suisse.',
  alternates: { canonical: `${B}/fr/membri`, languages: HREF },
}

export default function Page() { return <Membri lang="fr" /> }
