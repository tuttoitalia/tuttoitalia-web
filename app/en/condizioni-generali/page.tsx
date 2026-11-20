import type { Metadata } from 'next'
import { alternatesLingue } from '@/lib/seo'
import { CondizioniGenerali, AGB_TITOLO } from '@/components/Legale'
export const metadata: Metadata = { title: AGB_TITOLO.en, alternates: alternatesLingue('/condizioni-generali', 'en') }
export default function Page() { return <CondizioniGenerali lang="en" /> }
