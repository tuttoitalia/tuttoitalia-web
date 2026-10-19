import type { Metadata } from 'next'
import { Suspense } from 'react'
import AttivaClient from './AttivaClient'

export const metadata: Metadata = {
  title: 'Crea il tuo account',
  robots: { index: false },
}

// useSearchParams richiede un confine Suspense nell'export statico.
export default function AttivaAccountPage() {
  return (
    <Suspense fallback={null}>
      <AttivaClient />
    </Suspense>
  )
}
