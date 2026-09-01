import type { Metadata } from 'next'
import { Impressum, IMPRESSUM_TITOLO } from '@/components/Legale'
export const metadata: Metadata = { title: IMPRESSUM_TITOLO.de }
export default function Page() { return <Impressum lang="de" /> }
