import type { Metadata } from 'next'
import PaginaPubblicita, { alternatesPubb } from '@/app/pubblicita/PaginaPubblicita'
import { META_PUBB } from '@/app/pubblicita/testi'

export const metadata: Metadata = {
  title: META_PUBB.de.title,
  description: META_PUBB.de.description,
  alternates: alternatesPubb('de'),
}

export default function Page() { return <PaginaPubblicita lang="de" /> }
