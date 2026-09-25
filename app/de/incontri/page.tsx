import type { Metadata } from 'next'
import Incontri from '@/components/community/Incontri'
import { TC } from '@/lib/community-testi'

const B = 'https://www.tuttoitalia.ch'
const HREF = { 'it-CH': `${B}/incontri`, 'de-CH': `${B}/de/incontri`, 'fr-CH': `${B}/fr/incontri`, 'en': `${B}/en/incontri`, 'x-default': `${B}/incontri` }

export const metadata: Metadata = {
  title: TC.de.inc.titolo,
  description: TC.de.inc.intro,
  alternates: { canonical: `${B}/de/incontri`, languages: HREF },
}

export default function Page() { return <Incontri lang="de" /> }
