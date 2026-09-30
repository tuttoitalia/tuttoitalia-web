import type { Metadata } from 'next'
import { alternatesLingue } from '@/lib/seo'
import HomeLocale from '@/components/HomeLocale'
export const metadata: Metadata = {
  // absolute: il titolo contiene già il marchio, niente "— tuttoItalia.ch" in coda
  title: { absolute: 'tuttoItalia.ch — Das Portal der Italiener in der Schweiz' },
  alternates: alternatesLingue('', 'de'),
}
export default function HomeDe() { return <HomeLocale lang="de" /> }
