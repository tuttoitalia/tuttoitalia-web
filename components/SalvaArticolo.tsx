'use client'

import { useEffect, useState } from 'react'
import { leggiMembro } from '@/lib/membro'

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'
type Lang = 'it' | 'de' | 'fr' | 'en'

const T: Record<Lang, { salva: string; salvato: string; accedi: string }> = {
  it: { salva: 'Salva articolo', salvato: 'Salvato', accedi: 'Accedi per salvarlo nel tuo account' },
  de: { salva: 'Artikel speichern', salvato: 'Gespeichert', accedi: 'Melde dich an, um ihn zu speichern' },
  fr: { salva: 'Enregistrer l\'article', salvato: 'Enregistré', accedi: 'Connectez-vous pour l\'enregistrer' },
  en: { salva: 'Save article', salvato: 'Saved', accedi: 'Sign in to save it to your account' },
}

function Bookmark({ filled }: { filled: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
    </svg>
  )
}

// `etichetta`: testo del pulsante al posto di "Salva articolo" (le lettere dei lettori non sono articoli)
export default function SalvaArticolo({ slug, titolo, url, foto, lang, etichetta }: { slug: string; titolo?: string; url?: string; foto?: string; lang: string; etichetta?: string }) {
  const t = T[(['it', 'de', 'fr', 'en'].includes(lang) ? lang : 'it') as Lang]
  const [loggato, setLoggato] = useState(false)
  const [salvato, setSalvato] = useState(false)
  const [busy, setBusy] = useState(false)
  const [hint, setHint] = useState(false)

  useEffect(() => {
    const agg = () => {
      const m = leggiMembro()
      setLoggato(!!m)
      if (!m) { setSalvato(false); return }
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
    if (!m) { setHint(true); setTimeout(() => setHint(false), 3500); return }
    if (busy) return
    setBusy(true)
    const prima = salvato
    setSalvato(!prima) // ottimistico
    try {
      if (prima) {
        await fetch(`${ADMIN}/api/pubblico/salvati?slug=${encodeURIComponent(slug)}`, { method: 'DELETE', headers: { Authorization: `Bearer ${m.token}` } })
      } else {
        await fetch(`${ADMIN}/api/pubblico/salvati`, {
          method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${m.token}` },
          body: JSON.stringify({ slug, titolo, url, foto, lang }),
        })
      }
    } catch { setSalvato(prima) } finally { setBusy(false) }
  }

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <button type="button" onClick={toggle} disabled={busy} aria-pressed={salvato}
        className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 font-cooper font-semibold text-[13px] transition-colors ${salvato && loggato ? 'border-primary text-primary bg-primary/5' : 'border-line text-ink hover:border-primary hover:text-primary'}`}>
        <Bookmark filled={salvato && loggato} />
        {salvato && loggato ? t.salvato : (etichetta || t.salva)}
      </button>
      {hint && <span className="text-[12px] text-meta">{t.accedi}</span>}
    </div>
  )
}
