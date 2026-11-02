'use client'

// «Home › Turismo» nella riga dei bottoni (Foto, Calendario eventi, Concorsi, Lettere) dell'header,
// al posto della scritta rossa della rubrica sopra il titolo (Cirano, 02.11.2026, variante B).
// L'articolo lo porta nel posto #briciole-rubrica dell'header (components/Header.tsx). Sul telefono
// quella riga non c'è: l'articolo mostra le briciole sopra il titolo (vedi app/news/[slug]/page.tsx).
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import Link from '@/components/Link'

export default function BricioleRubrica({ casa, casaHref, nome, href }: { casa: string; casaHref: string; nome: string; href: string }) {
  const [posto, setPosto] = useState<HTMLElement | null>(null)
  useEffect(() => { setPosto(document.getElementById('briciole-rubrica')) }, [])
  if (!posto) return null
  return createPortal(
    <nav aria-label="Briciole" className="briciole-rubrica">
      <Link href={casaHref}>{casa}</Link>
      <span aria-hidden="true">›</span>
      <Link href={href} className="briciole-attiva">{nome}</Link>
    </nav>,
    posto,
  )
}
