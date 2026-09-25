import type { Metadata } from 'next'
import Membri from '@/components/Membri'

const B = 'https://www.tuttoitalia.ch'
const HREF = { 'it-CH': `${B}/membri`, 'de-CH': `${B}/de/membri`, 'fr-CH': `${B}/fr/membri`, 'en': `${B}/en/membri`, 'x-default': `${B}/membri` }

export const metadata: Metadata = {
  title: 'Join tuttoItalia.ch',
  description: 'Register for free on tuttoItalia.ch: contests, newsletter, saved articles, comments and soon dating, jobs, marketplace and property for Italians in Switzerland.',
  alternates: { canonical: `${B}/en/membri`, languages: HREF },
}

export default function Page() { return <Membri lang="en" /> }
