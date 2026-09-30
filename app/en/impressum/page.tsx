import type { Metadata } from 'next'
import { alternatesLingue } from '@/lib/seo'
import { Impressum, IMPRESSUM_TITOLO } from '@/components/Legale'
export const metadata: Metadata = { title: IMPRESSUM_TITOLO.en, alternates: alternatesLingue('/impressum', 'en') }
export default function Page() { return <Impressum lang="en" /> }
