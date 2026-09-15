import type { Metadata } from 'next'
import ChiSiamo, { CHI_SIAMO_TITOLO } from '@/components/ChiSiamo'

const B = 'https://www.tuttoitalia.ch'
const HREF = { 'it-CH': `${B}/chi-siamo`, 'de-CH': `${B}/de/chi-siamo`, 'fr-CH': `${B}/fr/chi-siamo`, 'en': `${B}/en/chi-siamo`, 'x-default': `${B}/chi-siamo` }

export const metadata: Metadata = {
  title: CHI_SIAMO_TITOLO.en,
  description: 'tuttoItalia.ch, since 2003 the first online newspaper in the Italian language in Switzerland: news, events, culture and services for the Italian-speaking community.',
  alternates: { canonical: `${B}/en/chi-siamo`, languages: HREF },
}

export default function Page() { return <ChiSiamo lang="en" /> }
