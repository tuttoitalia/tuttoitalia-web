'use client'

// Membri online adesso, a sinistra di «Accedi / Registrati» (Cirano, 03.11.2026).
// Solo il numero (nessun nome), dal gestionale: online = segnale negli ultimi 3 minuti (lib/presenza.ts).
// Si aggiorna ogni 2 minuti con la pagina in primo piano; con 0 o senza risposta non si vede.
import { useEffect, useState } from 'react'
import { contaOnline } from '@/lib/presenza'
import { ACCESSO_MEMBRI } from '@/lib/flags'

type Lang = 'it' | 'de' | 'fr' | 'en'
const T: Record<Lang, { online: string; titolo: (n: number) => string }> = {
  it: { online: 'online', titolo: n => `${n} ${n === 1 ? 'membro online' : 'membri online'} adesso` },
  de: { online: 'online', titolo: n => `${n} ${n === 1 ? 'Mitglied' : 'Mitglieder'} gerade online` },
  fr: { online: 'en ligne', titolo: n => `${n} ${n === 1 ? 'membre' : 'membres'} en ligne en ce moment` },
  en: { online: 'online', titolo: n => `${n} ${n === 1 ? 'member' : 'members'} online now` },
}

export default function MembriOnline({ lang }: { lang: string }) {
  const L = (['it', 'de', 'fr', 'en'].includes(lang) ? lang : 'it') as Lang
  const [n, setN] = useState<number | null>(null)

  useEffect(() => {
    if (!ACCESSO_MEMBRI) return
    let vivo = true
    const agg = () => { if (document.visibilityState === 'visible') contaOnline().then(v => { if (vivo) setN(v) }) }
    agg()
    const id = window.setInterval(agg, 120_000)
    document.addEventListener('visibilitychange', agg)
    // dopo l'accesso il membro appena entrato conta subito
    const dopo = () => window.setTimeout(agg, 1500)
    window.addEventListener('membro', dopo)
    return () => { vivo = false; window.clearInterval(id); document.removeEventListener('visibilitychange', agg); window.removeEventListener('membro', dopo) }
  }, [])

  if (!n) return null
  const t = T[L]
  return (
    <span title={t.titolo(n)} aria-label={t.titolo(n)}
      className="inline-flex items-center gap-1.5 rounded-full sm:border border-line px-1 sm:px-3 py-1.5 font-cooper font-semibold text-[13px] text-ink whitespace-nowrap">
      <span className="relative flex w-2 h-2" aria-hidden>
        <span className="absolute inline-flex w-full h-full rounded-full bg-[#16a34a] opacity-60 animate-ping" />
        <span className="relative inline-flex w-2 h-2 rounded-full bg-[#16a34a]" />
      </span>
      {n.toLocaleString('de-CH')}<span className="hidden sm:inline">{t.online}</span>
    </span>
  )
}
