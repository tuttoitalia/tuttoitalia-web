import type { Metadata } from 'next'
import { ChiediPage } from '@/components/ChiediPage'
import { CHAT } from '@/lib/i18n'

export const metadata: Metadata = { title: CHAT.fr.titolo, description: CHAT.fr.sottotitolo }

export default function ChiediFr() { return <ChiediPage lang="fr" /> }
