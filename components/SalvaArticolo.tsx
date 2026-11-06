'use client'

import { useEffect, useRef, useState } from 'react'
import { leggiMembro } from '@/lib/membro'
import { apriAccesso } from '@/lib/community'

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'
type Lang = 'it' | 'de' | 'fr' | 'en'

const T: Record<Lang, { salva: string; salvato: string; breve: string }> = {
  it: { salva: 'Salva articolo', salvato: 'Salvato', breve: 'Salva' },
  de: { salva: 'Artikel speichern', salvato: 'Gespeichert', breve: 'Speichern' },
  fr: { salva: 'Enregistrer l\'article', salvato: 'Enregistré', breve: 'Enregistrer' },
  en: { salva: 'Save article', salvato: 'Saved', breve: 'Save' },
}

// Chi tocca «Salva» senza account: si apre il popup Area membri (components/AccessoModale.tsx)
// con l'articolo in testa. L'intenzione resta nel sessionStorage, anche se l'accesso passa da
// Google/Microsoft/Facebook e la pagina si ricarica: appena il membro entra, l'articolo si
// salva da solo. Dopo mezz'ora la richiesta scade.
const IN_ATTESA = 'salva-dopo-accesso'
const VALIDITA_MS = 30 * 60 * 1000

function slugInAttesa(): string | null {
  try {
    const v = JSON.parse(sessionStorage.getItem(IN_ATTESA) || 'null')
    return v && typeof v.slug === 'string' && Date.now() - v.at < VALIDITA_MS ? v.slug : null
  } catch { return null }
}

function Bookmark({ filled }: { filled: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
    </svg>
  )
}

// `etichetta`: testo del pulsante al posto di "Salva articolo" (le lettere dei lettori non sono articoli)
// `compatto`: quarto bottone della barra Condividi / WhatsApp / Copia link / Salva (components/articolo/AzioniArticolo.tsx)
export default function SalvaArticolo({ slug, titolo, url, foto, lang, etichetta, compatto }: { slug: string; titolo?: string; url?: string; foto?: string; lang: string; etichetta?: string; compatto?: boolean }) {
  const t = T[(['it', 'de', 'fr', 'en'].includes(lang) ? lang : 'it') as Lang]
  const [loggato, setLoggato] = useState(false)
  const [salvato, setSalvato] = useState(false)
  const [busy, setBusy] = useState(false)

  const aggiungi = (token: string) => fetch(`${ADMIN}/api/pubblico/salvati`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ slug, titolo, url, foto, lang }),
  })
  const aggiungiRef = useRef(aggiungi)
  aggiungiRef.current = aggiungi

  useEffect(() => {
    const agg = () => {
      const m = leggiMembro()
      setLoggato(!!m)
      if (!m) { setSalvato(false); return }
      // Appena entrato dal popup aperto con «Salva»: si salva l'articolo che aveva scelto
      if (slugInAttesa() === slug) {
        try { sessionStorage.removeItem(IN_ATTESA) } catch { /* storage non disponibile */ }
        setSalvato(true)
        aggiungiRef.current(m.token).then(r => { if (!r.ok) setSalvato(false) }).catch(() => setSalvato(false))
        return
      }
      // C'è già tra i salvati?
      fetch(`${ADMIN}/api/pubblico/salvati`, { headers: { Authorization: `Bearer ${m.token}` } })
        .then(r => r.ok ? r.json() : { salvati: [] })
        .then(d => setSalvato((d.salvati || []).some((s: { slug: string }) => s.slug === slug)))
        .catch(() => {})
    }
    agg()
    window.addEventListener('membro', agg)
    window.addEventListener('storage', agg)
    return () => { window.removeEventListener('membro', agg); window.removeEventListener('storage', agg) }
  }, [slug])

  async function toggle() {
    const m = leggiMembro()
    if (!m) {
      try { sessionStorage.setItem(IN_ATTESA, JSON.stringify({ slug, at: Date.now() })) } catch { /* storage non disponibile */ }
      // `etichetta` arriva solo dalle lettere dei lettori: il popup dice «lettera» invece di «articolo»
      apriAccesso('registra', { tipo: 'salva', titolo, lettera: !!etichetta })
      return
    }
    if (busy) return
    setBusy(true)
    const prima = salvato
    setSalvato(!prima) // ottimistico
    try {
      if (prima) {
        await fetch(`${ADMIN}/api/pubblico/salvati?slug=${encodeURIComponent(slug)}`, { method: 'DELETE', headers: { Authorization: `Bearer ${m.token}` } })
      } else {
        await aggiungi(m.token)
      }
    } catch { setSalvato(prima) } finally { setBusy(false) }
  }

  if (compatto) {
    const on = salvato && loggato
    return (
      <button type="button" onClick={toggle} disabled={busy} aria-pressed={on} aria-label={on ? t.salvato : (etichetta || t.salva)}
        className={`flex flex-col items-center justify-center gap-1.5 rounded-[14px] border px-1 pb-2 pt-2.5 font-sans text-[12px] font-semibold leading-tight transition-colors ${on ? 'border-ink bg-ink text-page' : 'border-line bg-card text-ink'}`}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" /></svg>
        {on ? t.salvato : t.breve}
      </button>
    )
  }
  return (
    <div className="inline-flex flex-col items-start gap-1">
      <button type="button" onClick={toggle} disabled={busy} aria-pressed={salvato}
        className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 font-cooper font-semibold text-[13px] transition-colors ${salvato && loggato ? 'border-primary text-primary bg-primary/5' : 'border-line text-ink hover:border-primary hover:text-primary'}`}>
        <Bookmark filled={salvato && loggato} />
        {salvato && loggato ? t.salvato : (etichetta || t.salva)}
      </button>
    </div>
  )
}

// Sagoma invisibile (alta 0) larga come il pulsante «Salva articolo»: la usa il box evento
// dell'articolo per far finire il suo bordo destro dove finisce il pulsante.
export function SagomaSalva({ lang, etichetta }: { lang: string; etichetta?: string }) {
  const t = T[(lang as Lang)] || T.it
  return (
    <div aria-hidden className="invisible flex h-0 overflow-hidden items-center gap-2 border px-4 font-cooper font-semibold text-[13px]">
      <Bookmark filled={false} />
      {etichetta || t.salva}
    </div>
  )
}
