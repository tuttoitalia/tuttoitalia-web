import type { Metadata } from 'next'
import { LAVORO_PUBBLICO } from '@/lib/lavoro-lancio'
import Bacheca from '@/components/lavoro/Bacheca'
import { offerteLista } from '@/lib/lavoro-dati'

const B = 'https://www.tuttoitalia.ch'
const HREF = { 'it-CH': `${B}/lavoro`, 'de-CH': `${B}/de/lavoro`, 'fr-CH': `${B}/fr/lavoro`, 'en': `${B}/en/lavoro`, 'x-default': `${B}/lavoro` }

export const metadata: Metadata = {
  title: 'Jobs in Switzerland for Italian speakers',
  description: 'Job offers in Switzerland for Italian speakers: restaurants, retail, construction, care and more. Free, apply in a few taps.',
  alternates: { canonical: `${B}/en/lavoro`, languages: HREF },
  ...(LAVORO_PUBBLICO ? {} : { robots: { index: false } }),
}

export default function Page() { return <Bacheca lang="en" iniziali={offerteLista('en')} /> }
