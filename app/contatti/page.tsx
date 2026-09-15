import type { Metadata } from 'next'
import Contatti, { CONTATTI_TITOLO } from '@/components/Contatti'

const B = 'https://www.tuttoitalia.ch'
const HREF = { 'it-CH': `${B}/contatti`, 'de-CH': `${B}/de/contatti`, 'fr-CH': `${B}/fr/contatti`, 'en': `${B}/en/contatti`, 'x-default': `${B}/contatti` }

export const metadata: Metadata = {
  title: CONTATTI_TITOLO.it,
  description: 'Scrivi a tuttoItalia.ch: domande, richieste di intervista o segnalazione del tuo evento in Svizzera. Tuttoitalia GmbH, Zurigo.',
  alternates: { canonical: `${B}/contatti`, languages: HREF },
}

export default function Page() { return <Contatti lang="it" /> }
