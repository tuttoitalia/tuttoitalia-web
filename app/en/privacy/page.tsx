import type { Metadata } from 'next'
import { alternatesLingue } from '@/lib/seo'
import { Privacy, PRIVACY_TITOLO } from '@/components/Legale'
export const metadata: Metadata = { title: PRIVACY_TITOLO.en, alternates: alternatesLingue('/privacy', 'en') }
export default function Page() { return <Privacy lang="en" /> }
