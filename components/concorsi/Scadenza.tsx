'use client'

// Mostra il conto alla rovescia (ore:minuti:secondi, come su Base44) e fa scattare `quandoScaduto` quando arriva l'istante `quando` (ISO). Serve alle schermate d'attesa
// (pausa di 24 ore fra due iscrizioni, quiz fermo per 30 minuti): a quell'ora la schermata si aggiorna da sola e chi
// aveva la pagina aperta puo' partecipare senza ricaricarla. Se il gestionale dovesse ancora dire "aspetta" (orologi
// del browser e del server non allineati) riprova ogni 30 secondi, finche' la schermata resta in piedi.
import { useEffect, useRef, useState } from 'react'

const MAX_TIMER_MS = 2_147_000_000   // limite di setTimeout (~24,8 giorni)

export default function Scadenza({ quando, quandoScaduto, etichette }: { quando: string; quandoScaduto: () => void; etichette?: [string, string, string] }) {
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

  // conto alla rovescia visibile, aggiornato ogni secondo
  const [ora, setOra] = useState<number | null>(null)
  useEffect(() => {
    setOra(Date.now())
    const i = setInterval(() => setOra(Date.now()), 1000)
    return () => clearInterval(i)
  }, [])
  const fine = Date.parse(quando)
  if (ora == null || Number.isNaN(fine)) return null
  const resto = Math.max(0, Math.floor((fine - ora) / 1000))
  const due = (n: number) => String(n).padStart(2, '0')
  const testo = `${due(Math.floor(resto / 3600))}:${due(Math.floor((resto % 3600) / 60))}:${due(resto % 60)}`
  if (etichette) {
    const parti = [Math.floor(resto / 3600), Math.floor((resto % 3600) / 60), resto % 60]
    return (
      <div className="mt-4 flex items-start gap-2 sm:gap-3" role="timer" aria-live="off">
        {parti.map((n, i) => (
          <div key={i} className="flex items-start gap-2 sm:gap-3">
            {i > 0 && <span className="pt-3 font-cooper text-[32px] font-bold leading-none text-primary sm:text-[40px]">:</span>}
            <div className="flex min-w-[76px] flex-col items-center rounded-xl bg-ink px-3 py-3 sm:min-w-[96px]">
              <span className="font-cooper text-[36px] font-bold leading-none text-page [font-variant-numeric:tabular-nums] sm:text-[48px]">{due(n)}</span>
              <span className="mt-2 font-sans text-[13px] font-semibold uppercase tracking-wider text-page">{etichette[i]}</span>
            </div>
          </div>
        ))}
      </div>
    )
  }
  return (
    <p className="mt-3 font-cooper text-[40px] font-bold leading-none tracking-wide text-ink [font-variant-numeric:tabular-nums]" aria-live="off">
      {testo}
    </p>
  )
}
