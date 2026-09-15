import type { Metadata } from 'next'
import Contatti, { CONTATTI_TITOLO } from '@/components/Contatti'

const B = 'https://www.tuttoitalia.ch'
const HREF = { 'it-CH': `${B}/contatti`, 'de-CH': `${B}/de/contatti`, 'fr-CH': `${B}/fr/contatti`, 'en': `${B}/en/contatti`, 'x-default': `${B}/contatti` }

export const metadata: Metadata = {
  title: CONTATTI_TITOLO.de,
  description: 'Schreib tuttoItalia.ch: Fragen, Interviewanfragen oder Hinweise zu deiner Veranstaltung in der Schweiz. Tuttoitalia GmbH, Zürich.',
  alternates: { canonical: `${B}/de/contatti`, languages: HREF },
}

export default function Page() { return <Contatti lang="de" /> }
