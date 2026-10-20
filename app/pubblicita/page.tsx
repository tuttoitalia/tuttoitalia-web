import type { Metadata } from 'next'
import PaginaPubblicita, { alternatesPubb } from '@/app/pubblicita/PaginaPubblicita'
import { META_PUBB } from '@/app/pubblicita/testi'

export const metadata: Metadata = {
  title: META_PUBB.it.title,
  description: META_PUBB.it.description,
  alternates: alternatesPubb('it'),
}

export default function Page() { return <PaginaPubblicita lang="it" /> }
