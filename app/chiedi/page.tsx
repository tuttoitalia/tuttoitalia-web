import type { Metadata } from 'next'
import { alternatesLingue } from '@/lib/seo'
import { ChiediPage } from '@/components/ChiediPage'
import { CHAT } from '@/lib/i18n'

export const metadata: Metadata = {
  title: CHAT.it.titolo,
  description: CHAT.it.sottotitolo,
  alternates: alternatesLingue('/chiedi', 'it'),
}

export default function Chiedi() { return <ChiediPage lang="it" /> }
