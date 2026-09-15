import type { Metadata } from 'next'
import ChiSiamo, { CHI_SIAMO_TITOLO } from '@/components/ChiSiamo'

const B = 'https://www.tuttoitalia.ch'
const HREF = { 'it-CH': `${B}/chi-siamo`, 'de-CH': `${B}/de/chi-siamo`, 'fr-CH': `${B}/fr/chi-siamo`, 'en': `${B}/en/chi-siamo`, 'x-default': `${B}/chi-siamo` }

export const metadata: Metadata = {
  title: CHI_SIAMO_TITOLO.de,
  description: 'tuttoItalia.ch, seit 2003 die erste Online-Zeitung in italienischer Sprache in der Schweiz: Aktuelles, Events, Kultur und Dienstleistungen für die italienische Gemeinschaft.',
  alternates: { canonical: `${B}/de/chi-siamo`, languages: HREF },
}

export default function Page() { return <ChiSiamo lang="de" /> }
