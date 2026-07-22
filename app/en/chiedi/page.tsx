import type { Metadata } from 'next'
import { ChiediPage } from '@/components/ChiediPage'
import { CHAT } from '@/lib/i18n'

export const metadata: Metadata = { title: CHAT.en.titolo, description: CHAT.en.sottotitolo }

export default function ChiediEn() { return <ChiediPage lang="en" /> }
