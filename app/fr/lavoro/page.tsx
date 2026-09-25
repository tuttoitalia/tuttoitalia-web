import type { Metadata } from 'next'
import Annunci from '@/components/community/Annunci'
import { TC } from '@/lib/community-testi'

const B = 'https://www.tuttoitalia.ch'
const HREF = { 'it-CH': `${B}/lavoro`, 'de-CH': `${B}/de/lavoro`, 'fr-CH': `${B}/fr/lavoro`, 'en': `${B}/en/lavoro`, 'x-default': `${B}/lavoro` }

export const metadata: Metadata = {
  title: TC.fr.tipi.lavoro.titolo,
  description: TC.fr.tipi.lavoro.intro,
  alternates: { canonical: `${B}/fr/lavoro`, languages: HREF },
}

export default function Page() { return <Annunci lang="fr" tipi={['lavoro']} /> }
