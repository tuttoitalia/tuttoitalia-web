import type { Metadata } from 'next'
import ChiSiamo, { CHI_SIAMO_TITOLO } from '@/components/ChiSiamo'

const B = 'https://www.tuttoitalia.ch'
const HREF = { 'it-CH': `${B}/chi-siamo`, 'de-CH': `${B}/de/chi-siamo`, 'fr-CH': `${B}/fr/chi-siamo`, 'en': `${B}/en/chi-siamo`, 'x-default': `${B}/chi-siamo` }

export const metadata: Metadata = {
  title: CHI_SIAMO_TITOLO.it,
  description: 'tuttoItalia.ch, dal 2003 il primo giornale online in lingua italiana in Svizzera: attualità, eventi, cultura e servizi per la comunità italofona.',
  alternates: { canonical: `${B}/chi-siamo`, languages: HREF },
}

export default function Page() { return <ChiSiamo lang="it" /> }
