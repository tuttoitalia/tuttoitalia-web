'use client'

// Non rende nulla: fa scattare `quandoScaduto` quando arriva l'istante `quando` (ISO). Serve alle schermate d'attesa
// (pausa di 6 ore fra due iscrizioni, quiz fermo per 30 minuti): a quell'ora la schermata si aggiorna da sola e chi
// aveva la pagina aperta puo' partecipare senza ricaricarla. Se il gestionale dovesse ancora dire "aspetta" (orologi
// del browser e del server non allineati) riprova ogni 30 secondi, finche' la schermata resta in piedi.
import { useEffect, useRef } from 'react'

const MAX_TIMER_MS = 2_147_000_000   // limite di setTimeout (~24,8 giorni)

export default function Scadenza({ quando, quandoScaduto }: { quando: string; quandoScaduto: () => void }) {
  const azione = useRef(quandoScaduto)
  // sempre l'ultima funzione passata, ma aggiornata dopo il disegno (non durante)
  useEffect(() => { azione.current = quandoScaduto })

  useEffect(() => {
    let t: ReturnType<typeof setTimeout>
    const programma = (attesaMs: number) => {
      t = setTimeout(() => { azione.current(); programma(30_000) }, Math.min(Math.max(attesaMs, 1000), MAX_TIMER_MS))
    }
    const fine = Date.parse(quando)
    // una data non valida non deve diventare un giro continuo di richieste: la schermata resta com'e'
    if (Number.isNaN(fine)) return
    programma(fine - Date.now() + 1000)
    return () => clearTimeout(t)
  }, [quando])

  return null
}
