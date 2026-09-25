import type { Metadata } from 'next'
import Incontri from '@/components/community/Incontri'
import { TC } from '@/lib/community-testi'

const B = 'https://www.tuttoitalia.ch'
const HREF = { 'it-CH': `${B}/incontri`, 'de-CH': `${B}/de/incontri`, 'fr-CH': `${B}/fr/incontri`, 'en': `${B}/en/incontri`, 'x-default': `${B}/incontri` }

export const metadata: Metadata = {
  title: TC.it.inc.titolo,
  description: TC.it.inc.intro,
  alternates: { canonical: `${B}/incontri`, languages: HREF },
}

export default function Page() { return <Incontri lang="it" /> }
