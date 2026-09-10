import type { Metadata } from 'next'
import { Suspense } from 'react'
import ResetClient from './ResetClient'

export const metadata: Metadata = {
  title: 'Reimposta password',
  robots: { index: false },
}

// useSearchParams richiede un confine Suspense nell'export statico.
export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetClient />
    </Suspense>
  )
}
