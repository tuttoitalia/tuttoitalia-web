import type { Metadata } from 'next'
import { alternatesLingue } from '@/lib/seo'
import { ChiediPage } from '@/components/ChiediPage'
import { CHAT } from '@/lib/i18n'

export const metadata: Metadata = { title: CHAT.de.titolo, description: CHAT.de.sottotitolo, alternates: alternatesLingue('/chiedi', 'de') }

export default function ChiediDe() { return <ChiediPage lang="de" /> }
