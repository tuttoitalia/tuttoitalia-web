import type { Metadata } from 'next'
import { alternatesLingue } from '@/lib/seo'
import HomeLocale from '@/components/HomeLocale'
import { socialHome } from '@/lib/home-social'

export const metadata: Metadata = { alternates: alternatesLingue('', 'it'), ...socialHome('it') }

export default function Home() {
  return <HomeLocale lang="it" />
}
