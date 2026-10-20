import type { Metadata } from 'next'
import LavoraConNoi from '@/components/staff/LavoraConNoi'
import { META_LAVORA } from '@/components/staff/testi'
import { alternatesLingue } from '@/lib/seo'

// Candidature per lavorare agli eventi (stand, flyer, foto, interviste): profilo e candidature
// arrivano dalle API di my.tuttoitalia.ch col token del membro (components/staff/LavoraConNoi.tsx).
// Stessa pagina in tedesco, francese e inglese: app/de|fr|en/lavora-con-noi.
export const metadata: Metadata = {
  title: META_LAVORA.it.title,
  description: META_LAVORA.it.description,
  alternates: alternatesLingue('/lavora-con-noi', 'it'),
}

export default function Page() { return <LavoraConNoi lang="it" /> }
