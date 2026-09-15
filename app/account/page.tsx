import type { Metadata } from 'next'
import AccountPanel from '@/components/AccountPanel'

// Area riservata del membro: profilo, articoli salvati, concorsi, newsletter.
// Pagina client (i dati arrivano dalle API di my.tuttoitalia.ch col token membro).
export const metadata: Metadata = {
  title: 'Il tuo account',
  robots: { index: false },
}

export default function AccountPage() {
  return <AccountPanel />
}
