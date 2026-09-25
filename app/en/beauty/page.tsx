import type { Metadata } from 'next'
import StileDiVita, { TITOLI_STILE, DESCR_STILE } from '@/components/community/StileDiVita'

const B = 'https://www.tuttoitalia.ch'
const HREF = { 'it-CH': `${B}/beauty`, 'de-CH': `${B}/de/beauty`, 'fr-CH': `${B}/fr/beauty`, 'en': `${B}/en/beauty`, 'x-default': `${B}/beauty` }

export const metadata: Metadata = {
  title: TITOLI_STILE.beauty.en,
  description: DESCR_STILE.beauty.en,
  alternates: { canonical: `${B}/en/beauty`, languages: HREF },
}

export default function Page() { return <StileDiVita tema="beauty" lang="en" /> }
