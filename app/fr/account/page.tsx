import type { Metadata } from 'next'
import AccountPanel from '@/components/AccountPanel'

export const metadata: Metadata = {
  title: 'Votre compte',
  robots: { index: false },
}

export default function AccountFrPage() {
  return <AccountPanel />
}
