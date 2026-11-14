import type { Metadata } from 'next'
import { alternatesLingue } from '@/lib/seo'
import HomeLocale from '@/components/HomeLocale'
import { socialHome } from '@/lib/home-social'
export const metadata: Metadata = {
  // absolute: il titolo contiene già il marchio, niente "| tuttoItalia.ch" in coda
  title: { absolute: 'tuttoItalia.ch | The portal for Italians in Switzerland' },
  description: 'News, events, culture, food and services for Italians in Switzerland. The first Italian-language online magazine in Switzerland, since 2003.',
  alternates: alternatesLingue('', 'en'), ...socialHome('en'),
}
export default function HomeEn() { return <HomeLocale lang="en" /> }
