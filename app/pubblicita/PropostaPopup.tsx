'use client'

// Bottone «Richiedi una proposta» della sezione in basso: apre lo stesso percorso a passi
// della testata in una finestra. Si chiude solo con la X (niente clic fuori, niente Esc).

import { useEffect, useRef, useState } from 'react'
import BookingForm from './BookingForm'
import type { LinguaPubb } from './testi'

const CHIUDI: Record<LinguaPubb, string> = { it: 'Chiudi', de: 'Schliessen', fr: 'Fermer', en: 'Close' }

export default function PropostaPopup({ lang, testo }: { lang: LinguaPubb; testo: string }) {
  const [aperto, setAperto] = useState(false)
  const finestra = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = finestra.current
    if (!d) return
    if (aperto && !d.open) d.showModal()
    if (!aperto && d.open) d.close()
    // la pagina sotto non scorre mentre la finestra è aperta
    document.documentElement.style.overflow = aperto ? 'hidden' : ''
    return () => { document.documentElement.style.overflow = '' }
  }, [aperto])

  return (
    <>
      <button type="button" className="pbtn" onClick={() => setAperto(true)} aria-haspopup="dialog">{testo}</button>
      <dialog
        ref={finestra}
        className="ppopup"
        aria-label={testo}
        onCancel={e => e.preventDefault()}
        onClose={() => setAperto(false)}
      >
        {/* la X sta fuori dal corpo che scorre, così resta sempre visibile in alto */}
        <button type="button" className="ppopup__x" onClick={() => setAperto(false)} aria-label={CHIUDI[lang]}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
        <div className="pquiz ppopup__corpo">
          {aperto && <BookingForm lang={lang} idp="pop-" />}
        </div>
      </dialog>
    </>
  )
}
