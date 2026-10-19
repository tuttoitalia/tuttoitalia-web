import type { Metadata } from 'next'
import Annunci from '@/components/community/Annunci'
import SchedeLavoro from '@/components/lavoro/SchedeLavoro'
import { TC } from '@/lib/community-testi'

const B = 'https://www.tuttoitalia.ch'
const HREF = { 'it-CH': `${B}/lavoro/cerco`, 'de-CH': `${B}/de/lavoro/cerco`, 'fr-CH': `${B}/fr/lavoro/cerco`, 'en': `${B}/en/lavoro/cerco`, 'x-default': `${B}/lavoro/cerco` }

export const metadata: Metadata = {
  title: TC.en.tipi.lavoro.titolo,
  description: TC.en.tipi.lavoro.intro,
  alternates: { canonical: `${B}/en/lavoro/cerco`, languages: HREF },
}

export default function Page() {
  return (
    <>
      <div className="container-tt max-w-6xl pt-6"><SchedeLavoro lang="en" attiva="cerco" /></div>
      <Annunci lang="en" tipi={['lavoro']} />
    </>
  )
}
