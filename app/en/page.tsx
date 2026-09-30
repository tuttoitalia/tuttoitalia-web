import type { Metadata } from 'next'
import { alternatesLingue } from '@/lib/seo'
import HomeLocale from '@/components/HomeLocale'
export const metadata: Metadata = {
  // absolute: il titolo contiene già il marchio, niente "— tuttoItalia.ch" in coda
  title: { absolute: 'tuttoItalia.ch — The portal for Italians in Switzerland' },
  alternates: alternatesLingue('', 'en'),
}
export default function HomeEn() { return <HomeLocale lang="en" /> }
