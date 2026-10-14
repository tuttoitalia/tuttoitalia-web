import type { Metadata } from 'next'
import LavoraConNoi from '@/components/staff/LavoraConNoi'

// Candidature per lavorare agli eventi (stand, flyer, foto, interviste): profilo e candidature
// arrivano dalle API di my.tuttoitalia.ch col token del membro (components/staff/LavoraConNoi.tsx).
export const metadata: Metadata = {
  title: 'Lavora con noi agli eventi',
  description: 'Hostess, fotografi, videomaker e promoter agli eventi italiani in Svizzera con tuttoItalia.ch: un compenso per ogni turno oppure un biglietto omaggio per un concerto.',
  alternates: { canonical: 'https://www.tuttoitalia.ch/lavora-con-noi' },
}

export default function Page() { return <LavoraConNoi /> }
