import type { Metadata } from 'next'
import AccountPanel from '@/components/AccountPanel'

export const metadata: Metadata = {
  title: 'Dein Konto',
  robots: { index: false },
}

export default function AccountDePage() {
  return <AccountPanel />
}
