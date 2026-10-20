import type { Metadata } from 'next'
import { LAVORO_PUBBLICO } from '@/lib/lavoro-lancio'
import Bacheca from '@/components/lavoro/Bacheca'
import { offerteLista } from '@/lib/lavoro-dati'

const B = 'https://www.tuttoitalia.ch'
const HREF = { 'it-CH': `${B}/lavoro`, 'de-CH': `${B}/de/lavoro`, 'fr-CH': `${B}/fr/lavoro`, 'en': `${B}/en/lavoro`, 'x-default': `${B}/lavoro` }

export const metadata: Metadata = {
  title: 'Lavoro in Svizzera per chi parla italiano',
  description: 'Offerte di lavoro in Svizzera per chi parla italiano: ristorazione, vendita, edilizia, sanità e altro. Gratis, candidatura in pochi tocchi.',
  alternates: { canonical: `${B}/lavoro`, languages: HREF },
  ...(LAVORO_PUBBLICO ? {} : { robots: { index: false } }),
}

export default function Page() { return <Bacheca lang="it" iniziali={offerteLista('it')} /> }
