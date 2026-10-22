import type { Metadata } from 'next'
import DiventaMediaPartner from '@/components/media-partner/DiventaMediaPartner'
import { posterMediaPartner } from '@/lib/media-partner-poster'

// Area riservata a promoter e agenzie: accesso con richiesta e codice personale (fuori da Google).
export const metadata: Metadata = {
  title: 'Media Partner werden | TuttoItalia',
  robots: { index: false, follow: false },
}

export default function Page() {
  const { poster, nMP } = posterMediaPartner()
  return <DiventaMediaPartner lang="de" poster={poster} nMP={nMP} />
}
