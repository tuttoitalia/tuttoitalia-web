import type { Metadata } from 'next'
import { alternatesLingue } from '@/lib/seo'
import { ChiediPage } from '@/components/ChiediPage'
import { CHAT } from '@/lib/i18n'

export const metadata: Metadata = { title: CHAT.en.titolo, description: CHAT.en.sottotitolo, alternates: alternatesLingue('/chiedi', 'en') }

export default function ChiediEn() { return <ChiediPage lang="en" /> }
