import type { Metadata } from 'next'
import Annunci from '@/components/community/Annunci'
import { TC } from '@/lib/community-testi'

const B = 'https://www.tuttoitalia.ch'
const HREF = { 'it-CH': `${B}/lavoro`, 'de-CH': `${B}/de/lavoro`, 'fr-CH': `${B}/fr/lavoro`, 'en': `${B}/en/lavoro`, 'x-default': `${B}/lavoro` }

export const metadata: Metadata = {
  title: TC.de.tipi.lavoro.titolo,
  description: TC.de.tipi.lavoro.intro,
  alternates: { canonical: `${B}/de/lavoro`, languages: HREF },
}

export default function Page() { return <Annunci lang="de" tipi={['lavoro']} /> }
