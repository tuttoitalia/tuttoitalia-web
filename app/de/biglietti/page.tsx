import type { Metadata } from 'next'
import BachecaBiglietti from '@/components/community/BachecaBiglietti'
import { TB } from '@/lib/biglietti-bacheca-testi'
import { eventiBacheca } from '@/lib/biglietti-bacheca-eventi'

const B = 'https://www.tuttoitalia.ch'
const HREF = { 'it-CH': `${B}/biglietti`, 'de-CH': `${B}/de/biglietti`, 'fr-CH': `${B}/fr/biglietti`, 'en': `${B}/en/biglietti`, 'x-default': `${B}/biglietti` }

export const metadata: Metadata = {
  title: TB.de.meta.titolo,
  description: TB.de.meta.descrizione,
  alternates: { canonical: `${B}/de/biglietti`, languages: HREF },
}

export default function Page() { return <BachecaBiglietti lang="de" eventi={eventiBacheca()} /> }
