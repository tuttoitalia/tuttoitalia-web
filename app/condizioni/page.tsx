import type { Metadata } from 'next'
import { alternatesLingue } from '@/lib/seo'
import { Condizioni, CONDIZIONI_TITOLO } from '@/components/Legale'
export const metadata: Metadata = { title: CONDIZIONI_TITOLO.it, alternates: alternatesLingue('/condizioni', 'it') }
export default function Page() { return <Condizioni lang="it" /> }
