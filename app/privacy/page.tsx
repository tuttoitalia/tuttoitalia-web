import type { Metadata } from 'next'
import { alternatesLingue } from '@/lib/seo'
import { Privacy, PRIVACY_TITOLO } from '@/components/Legale'
export const metadata: Metadata = { title: PRIVACY_TITOLO.it, alternates: alternatesLingue('/privacy', 'it') }
export default function Page() { return <Privacy lang="it" /> }
