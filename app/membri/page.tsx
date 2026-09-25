import type { Metadata } from 'next'
import Membri from '@/components/Membri'

const B = 'https://www.tuttoitalia.ch'
const HREF = { 'it-CH': `${B}/membri`, 'de-CH': `${B}/de/membri`, 'fr-CH': `${B}/fr/membri`, 'en': `${B}/en/membri`, 'x-default': `${B}/membri` }

export const metadata: Metadata = {
  title: 'Registrati a tuttoItalia.ch',
  description: 'Registrati gratis a tuttoItalia.ch: concorsi, newsletter, articoli salvati, commenti e presto incontri, lavoro, mercatino e immobiliare per gli italiani in Svizzera.',
  alternates: { canonical: `${B}/membri`, languages: HREF },
}

export default function Page() { return <Membri lang="it" /> }
