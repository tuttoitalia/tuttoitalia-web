'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'

// A ogni cambio di pagina si riparte dalla cima della finestra. Next.js da solo porta in
// vista solo l'inizio del contenuto (<main>): il banner sopra la testata restava fuori
// schermo e la testata fissa copriva categoria e titolo della notizia appena aperta.
// Con "Indietro"/"Avanti" del browser invece si lascia fare al browser, che rimette la
// pagina dove la si era lasciata. Le ancore (#sezione) restano come sono.
export default function ScrollInCima() {
  const pathname = usePathname()
  const daCronologia = useRef(false)
  const primo = useRef(true)

  useEffect(() => {
    const segna = () => { daCronologia.current = true }
    window.addEventListener('popstate', segna)
    return () => window.removeEventListener('popstate', segna)
  }, [])

  useEffect(() => {
    if (primo.current) { primo.current = false; return }   // primo caricamento: decide il browser
    if (daCronologia.current) { daCronologia.current = false; return }
    if (window.location.hash) return
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname])

  return null
}
