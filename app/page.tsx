import type { Metadata } from 'next'
import { alternatesLingue } from '@/lib/seo'
import HomeLocale from '@/components/HomeLocale'

export const metadata: Metadata = { alternates: alternatesLingue('', 'it') }

export default function Home() {
  return <HomeLocale lang="it" />
}
