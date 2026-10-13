import type { Metadata } from 'next'
import { alternatesLingue } from '@/lib/seo'
import LineeEditoriali, { LINEE_TITOLO } from '@/components/LineeEditoriali'
export const metadata: Metadata = { title: LINEE_TITOLO.fr, alternates: alternatesLingue('/linee-editoriali', 'fr') }
export default function Page() { return <LineeEditoriali lang="fr" /> }
