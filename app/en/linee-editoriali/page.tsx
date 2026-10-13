import type { Metadata } from 'next'
import { alternatesLingue } from '@/lib/seo'
import LineeEditoriali, { LINEE_TITOLO } from '@/components/LineeEditoriali'
export const metadata: Metadata = { title: LINEE_TITOLO.en, alternates: alternatesLingue('/linee-editoriali', 'en') }
export default function Page() { return <LineeEditoriali lang="en" /> }
