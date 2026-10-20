import type { Metadata } from 'next'
import LavoraConNoi from '@/components/staff/LavoraConNoi'
import { META_LAVORA } from '@/components/staff/testi'
import { alternatesLingue } from '@/lib/seo'

export const metadata: Metadata = {
  title: META_LAVORA.en.title,
  description: META_LAVORA.en.description,
  alternates: alternatesLingue('/lavora-con-noi', 'en'),
}

export default function Page() { return <LavoraConNoi lang="en" /> }
