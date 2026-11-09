import type { Metadata } from 'next'
import BachecaBiglietti from '@/components/community/BachecaBiglietti'
import { TB } from '@/lib/biglietti-bacheca-testi'
import { eventiBacheca } from '@/lib/biglietti-bacheca-eventi'

const B = 'https://www.tuttoitalia.ch'
const HREF = { 'it-CH': `${B}/biglietti`, 'de-CH': `${B}/de/biglietti`, 'fr-CH': `${B}/fr/biglietti`, 'en': `${B}/en/biglietti`, 'x-default': `${B}/biglietti` }

export const metadata: Metadata = {
  title: TB.fr.meta.titolo,
  description: TB.fr.meta.descrizione,
  alternates: { canonical: `${B}/fr/biglietti`, languages: HREF },
}

export default function Page() { return <BachecaBiglietti lang="fr" eventi={eventiBacheca()} /> }
