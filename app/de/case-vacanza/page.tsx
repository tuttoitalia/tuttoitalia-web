import type { Metadata } from 'next'
import Annunci from '@/components/community/Annunci'
import { TC } from '@/lib/community-testi'

const B = 'https://www.tuttoitalia.ch'
const HREF = { 'it-CH': `${B}/case-vacanza`, 'de-CH': `${B}/de/case-vacanza`, 'fr-CH': `${B}/fr/case-vacanza`, 'en': `${B}/en/case-vacanza`, 'x-default': `${B}/case-vacanza` }

export const metadata: Metadata = {
  title: TC.de.tipi.casa_vacanza.titolo,
  description: TC.de.tipi.casa_vacanza.intro,
  alternates: { canonical: `${B}/de/case-vacanza`, languages: HREF },
}

export default function Page() { return <Annunci lang="de" tipi={['casa_vacanza', 'immobiliare']} /> }
