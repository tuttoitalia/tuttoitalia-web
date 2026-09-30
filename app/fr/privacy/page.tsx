import type { Metadata } from 'next'
import { alternatesLingue } from '@/lib/seo'
import { Privacy, PRIVACY_TITOLO } from '@/components/Legale'
export const metadata: Metadata = { title: PRIVACY_TITOLO.fr, alternates: alternatesLingue('/privacy', 'fr') }
export default function Page() { return <Privacy lang="fr" /> }
