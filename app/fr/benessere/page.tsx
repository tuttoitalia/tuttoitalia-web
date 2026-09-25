import type { Metadata } from 'next'
import StileDiVita, { TITOLI_STILE, DESCR_STILE } from '@/components/community/StileDiVita'

const B = 'https://www.tuttoitalia.ch'
const HREF = { 'it-CH': `${B}/benessere`, 'de-CH': `${B}/de/benessere`, 'fr-CH': `${B}/fr/benessere`, 'en': `${B}/en/benessere`, 'x-default': `${B}/benessere` }

export const metadata: Metadata = {
  title: TITOLI_STILE.benessere.fr,
  description: DESCR_STILE.benessere.fr,
  alternates: { canonical: `${B}/fr/benessere`, languages: HREF },
}

export default function Page() { return <StileDiVita tema="benessere" lang="fr" /> }
