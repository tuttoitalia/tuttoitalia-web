import type { Metadata } from 'next'
import Annunci from '@/components/community/Annunci'
import { TC } from '@/lib/community-testi'

const B = 'https://www.tuttoitalia.ch'
const HREF = { 'it-CH': `${B}/mercatino`, 'de-CH': `${B}/de/mercatino`, 'fr-CH': `${B}/fr/mercatino`, 'en': `${B}/en/mercatino`, 'x-default': `${B}/mercatino` }

export const metadata: Metadata = {
  title: TC.it.tipi.mercatino.titolo,
  description: TC.it.tipi.mercatino.intro,
  alternates: { canonical: `${B}/mercatino`, languages: HREF },
}

export default function Page() { return <Annunci lang="it" tipi={['mercatino']} /> }
