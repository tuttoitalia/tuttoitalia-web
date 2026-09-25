import type { Metadata } from 'next'
import Membri from '@/components/Membri'

const B = 'https://www.tuttoitalia.ch'
const HREF = { 'it-CH': `${B}/membri`, 'de-CH': `${B}/de/membri`, 'fr-CH': `${B}/fr/membri`, 'en': `${B}/en/membri`, 'x-default': `${B}/membri` }

export const metadata: Metadata = {
  title: 'Registriere dich bei tuttoItalia.ch',
  description: 'Kostenlos registrieren bei tuttoItalia.ch: Gewinnspiele, Newsletter, gespeicherte Artikel, Kommentare und bald Kontakte, Jobs, Marktplatz und Immobilien für Italiener in der Schweiz.',
  alternates: { canonical: `${B}/de/membri`, languages: HREF },
}

export default function Page() { return <Membri lang="de" /> }
