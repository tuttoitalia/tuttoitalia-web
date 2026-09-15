import type { Metadata } from 'next'
import ChiSiamo, { CHI_SIAMO_TITOLO } from '@/components/ChiSiamo'

const B = 'https://www.tuttoitalia.ch'
const HREF = { 'it-CH': `${B}/chi-siamo`, 'de-CH': `${B}/de/chi-siamo`, 'fr-CH': `${B}/fr/chi-siamo`, 'en': `${B}/en/chi-siamo`, 'x-default': `${B}/chi-siamo` }

export const metadata: Metadata = {
  title: CHI_SIAMO_TITOLO.fr,
  description: 'tuttoItalia.ch, depuis 2003 le premier journal en ligne en langue italienne en Suisse : actualité, événements, culture et services pour la communauté italophone.',
  alternates: { canonical: `${B}/fr/chi-siamo`, languages: HREF },
}

export default function Page() { return <ChiSiamo lang="fr" /> }
