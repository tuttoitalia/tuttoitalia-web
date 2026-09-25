import type { Metadata } from 'next'
import ClubSportivi from '@/components/community/ClubSportivi'
import { TC } from '@/lib/community-testi'

const B = 'https://www.tuttoitalia.ch'
const HREF = { 'it-CH': `${B}/sport-coni`, 'de-CH': `${B}/de/sport-coni`, 'fr-CH': `${B}/fr/sport-coni`, 'en': `${B}/en/sport-coni`, 'x-default': `${B}/sport-coni` }

export const metadata: Metadata = {
  title: TC.it.club.titolo,
  description: TC.it.club.intro,
  alternates: { canonical: `${B}/sport-coni`, languages: HREF },
}

export default function Page() { return <ClubSportivi lang="it" /> }
