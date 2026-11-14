import type { Metadata } from 'next'
import { alternatesLingue } from '@/lib/seo'
import HomeLocale from '@/components/HomeLocale'
import { socialHome } from '@/lib/home-social'
export const metadata: Metadata = {
  // absolute: il titolo contiene già il marchio, niente "| tuttoItalia.ch" in coda
  title: { absolute: 'tuttoItalia.ch | Das Portal der Italiener in der Schweiz' },
  description: 'Aktuelles, Veranstaltungen, Kultur, Gastronomie und Dienstleistungen für Italienerinnen und Italiener in der Schweiz. Das erste italienischsprachige Online-Magazin der Schweiz, seit 2003.',
  alternates: alternatesLingue('', 'de'), ...socialHome('de'),
}
export default function HomeDe() { return <HomeLocale lang="de" /> }
