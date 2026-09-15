import type { Metadata } from 'next'
import Contatti, { CONTATTI_TITOLO } from '@/components/Contatti'

const B = 'https://www.tuttoitalia.ch'
const HREF = { 'it-CH': `${B}/contatti`, 'de-CH': `${B}/de/contatti`, 'fr-CH': `${B}/fr/contatti`, 'en': `${B}/en/contatti`, 'x-default': `${B}/contatti` }

export const metadata: Metadata = {
  title: CONTATTI_TITOLO.en,
  description: 'Write to tuttoItalia.ch: questions, interview requests or news about your event in Switzerland. Tuttoitalia GmbH, Zurich.',
  alternates: { canonical: `${B}/en/contatti`, languages: HREF },
}

export default function Page() { return <Contatti lang="en" /> }
