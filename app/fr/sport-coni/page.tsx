import type { Metadata } from 'next'
import ClubSportivi from '@/components/community/ClubSportivi'
import { TC } from '@/lib/community-testi'

const B = 'https://www.tuttoitalia.ch'
const HREF = { 'it-CH': `${B}/sport-coni`, 'de-CH': `${B}/de/sport-coni`, 'fr-CH': `${B}/fr/sport-coni`, 'en': `${B}/en/sport-coni`, 'x-default': `${B}/sport-coni` }

export const metadata: Metadata = {
  title: TC.fr.club.titolo,
  description: TC.fr.club.intro,
  alternates: { canonical: `${B}/fr/sport-coni`, languages: HREF },
}

export default function Page() { return <ClubSportivi lang="fr" /> }
