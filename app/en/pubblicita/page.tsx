import type { Metadata } from 'next'
import PaginaPubblicita, { alternatesPubb } from '@/app/pubblicita/PaginaPubblicita'
import { META_PUBB } from '@/app/pubblicita/testi'

export const metadata: Metadata = {
  title: META_PUBB.en.title,
  description: META_PUBB.en.description,
  alternates: alternatesPubb('en'),
}

export default function Page() { return <PaginaPubblicita lang="en" /> }
