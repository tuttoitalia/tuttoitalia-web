import type { Metadata } from 'next'
import Annunci from '@/components/community/Annunci'
import { TC } from '@/lib/community-testi'

const B = 'https://www.tuttoitalia.ch'
const HREF = { 'it-CH': `${B}/immobiliare`, 'de-CH': `${B}/de/immobiliare`, 'fr-CH': `${B}/fr/immobiliare`, 'en': `${B}/en/immobiliare`, 'x-default': `${B}/immobiliare` }

export const metadata: Metadata = {
  title: TC.fr.tipi.immobiliare.titolo,
  description: TC.fr.tipi.immobiliare.intro,
  alternates: { canonical: `${B}/fr/immobiliare`, languages: HREF },
}

export default function Page() { return <Annunci lang="fr" tipi={['immobiliare', 'casa_vacanza']} /> }
