import type { Metadata } from 'next'
import StileDiVita, { TITOLI_STILE, DESCR_STILE } from '@/components/community/StileDiVita'

const B = 'https://www.tuttoitalia.ch'
const HREF = { 'it-CH': `${B}/alimentazione`, 'de-CH': `${B}/de/alimentazione`, 'fr-CH': `${B}/fr/alimentazione`, 'en': `${B}/en/alimentazione`, 'x-default': `${B}/alimentazione` }

export const metadata: Metadata = {
  title: TITOLI_STILE.alimentazione.fr,
  description: DESCR_STILE.alimentazione.fr,
  alternates: { canonical: `${B}/fr/alimentazione`, languages: HREF },
}

export default function Page() { return <StileDiVita tema="alimentazione" lang="fr" /> }
