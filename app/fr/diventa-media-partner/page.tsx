import type { Metadata } from 'next'
import DiventaMediaPartner from '@/components/media-partner/DiventaMediaPartner'
import { posterMediaPartner } from '@/lib/media-partner-poster'

// Area riservata a promoter e agenzie: accesso con richiesta e codice personale (fuori da Google).
export const metadata: Metadata = {
  title: 'TuttoItalia Media Partner de votre événement',
  robots: { index: false, follow: false },
  // anteprima nei messaggi: il muro delle locandine Media Partner (scripts/og-media-partner.mjs)
  openGraph: { images: [{ url: '/og/media-partner.jpg', width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image', images: ['/og/media-partner.jpg'] },
}

export default function Page() {
  const { poster, nMP } = posterMediaPartner()
  return <DiventaMediaPartner lang="fr" poster={poster} nMP={nMP} />
}
