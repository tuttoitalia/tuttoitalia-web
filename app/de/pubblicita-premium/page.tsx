// Pagina di prova (22.10.2026): la pagina Pubblicità con il modulo dentro la testata.
// Non indicizzata e fuori dalla sitemap; il canonical punta alla pagina vera.
import type { Metadata } from 'next'
import PaginaPubblicita, { alternatesPubb } from '@/app/pubblicita/PaginaPubblicita'
import { META_PUBB } from '@/app/pubblicita/testi'

export const metadata: Metadata = {
  title: META_PUBB.de.title,
  description: META_PUBB.de.description,
  alternates: { canonical: alternatesPubb('de').canonical },
  robots: { index: false, follow: false },
}

export default function Page() { return <PaginaPubblicita lang="de" premium /> }
