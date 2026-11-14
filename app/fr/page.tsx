import type { Metadata } from 'next'
import { alternatesLingue } from '@/lib/seo'
import HomeLocale from '@/components/HomeLocale'
import { socialHome } from '@/lib/home-social'
export const metadata: Metadata = {
  // absolute: il titolo contiene già il marchio, niente "| tuttoItalia.ch" in coda
  title: { absolute: 'tuttoItalia.ch | Le portail des Italiens en Suisse' },
  description: 'Actualité, événements, culture, gastronomie et services pour les Italiens de Suisse. Le premier magazine en ligne en italien de Suisse, depuis 2003.',
  alternates: alternatesLingue('', 'fr'), ...socialHome('fr'),
}
export default function HomeFr() { return <HomeLocale lang="fr" /> }
