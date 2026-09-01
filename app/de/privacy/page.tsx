import type { Metadata } from 'next'
import { Privacy, PRIVACY_TITOLO } from '@/components/Legale'
export const metadata: Metadata = { title: PRIVACY_TITOLO.de }
export default function Page() { return <Privacy lang="de" /> }
