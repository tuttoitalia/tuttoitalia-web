import type { Metadata } from 'next'
import { ChiediPage } from '@/components/ChiediPage'
import { CHAT } from '@/lib/i18n'

export const metadata: Metadata = {
  title: CHAT.it.titolo,
  description: CHAT.it.sottotitolo,
  alternates: { canonical: 'https://www.tuttoitalia.ch/chiedi/' },
}

export default function Chiedi() { return <ChiediPage lang="it" /> }
