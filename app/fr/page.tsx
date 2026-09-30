import type { Metadata } from 'next'
import { alternatesLingue } from '@/lib/seo'
import HomeLocale from '@/components/HomeLocale'
export const metadata: Metadata = {
  // absolute: il titolo contiene già il marchio, niente "— tuttoItalia.ch" in coda
  title: { absolute: 'tuttoItalia.ch — Le portail des Italiens en Suisse' },
  alternates: alternatesLingue('', 'fr'),
}
export default function HomeFr() { return <HomeLocale lang="fr" /> }
