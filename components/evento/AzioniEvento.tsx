'use client'

import { useEffect, useRef, useState } from 'react'
import type { Lang } from '@/lib/i18n'
import { TS } from './testi-scheda'
import { dentroSchermo } from '@/lib/dentro-schermo'

// Azioni della testata: aggiungi al calendario (Google oppure file .ics per Apple e Outlook)
// e condividi: una tendina come quella del calendario (WhatsApp, Facebook, email, copia del link),
// con in fondo il menu di sistema del telefono («Altre app…») dove esiste (Cirano, 23.10.2026:
// prima sul telefono si apriva subito il popup di sistema).
// Orari "flottanti" (senza fuso): chi apre il file in Svizzera vede l'ora giusta dell'evento.

type Props = {
  lang: Lang
  titolo: string
  url: string
  luogo: string
  data: string | null      // YYYY-MM-DD
  ora: string | null       // HH:MM
  dettagli: string
}

const due = (n: number) => String(n).padStart(2, '0')

function tempi(data: string, ora: string | null) {
  const [y, m, d] = data.split('-').map(Number)
  if (!ora) {
    const fine = new Date(Date.UTC(y, m - 1, d + 1))
    return { tuttoIlGiorno: true, inizio: `${y}${due(m)}${due(d)}`, fine: `${fine.getUTCFullYear()}${due(fine.getUTCMonth() + 1)}${due(fine.getUTCDate())}` }
  }
  const [hh, mm] = ora.split(':').map(Number)
  // nessun orario di fine a database: tre ore bastano per un promemoria in agenda
  const f = new Date(Date.UTC(y, m - 1, d, hh + 3, mm))
  return {
    tuttoIlGiorno: false,
    inizio: `${y}${due(m)}${due(d)}T${due(hh)}${due(mm)}00`,
    fine: `${f.getUTCFullYear()}${due(f.getUTCMonth() + 1)}${due(f.getUTCDate())}T${due(f.getUTCHours())}${due(f.getUTCMinutes())}00`,
  }
}

const icsTesto = (s: string) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1')

function Ic({ d, size = 18 }: { d: React.ReactNode; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>{d}</svg>
}

export default function AzioniEvento({ lang, titolo, url, luogo, data, ora, dettagli }: Props) {
  const t = TS[lang]
  const [aperto, setAperto] = useState<'cal' | 'share' | null>(null)
  const [copiato, setCopiato] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!aperto) return
    const fuori = (ev: MouseEvent) => { if (box.current && !box.current.contains(ev.target as Node)) setAperto(null) }
    const esc = (ev: KeyboardEvent) => { if (ev.key === 'Escape') setAperto(null) }
    document.addEventListener('mousedown', fuori)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('mousedown', fuori); document.removeEventListener('keydown', esc) }
  }, [aperto])

  const tt = data ? tempi(data, ora) : null
  const google = tt
    ? `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(titolo)}&dates=${tt.inizio}/${tt.fine}&ctz=Europe/Zurich&location=${encodeURIComponent(luogo)}&details=${encodeURIComponent(`${dettagli}\n${url}`)}`
    : null

  function scaricaIcs() {
    if (!tt) return
    const dt = (k: string, v: string) => (tt.tuttoIlGiorno ? `${k};VALUE=DATE:${v}` : `${k}:${v}`)
    const ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//tuttoitalia.ch//eventi//IT', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:${url.replace(/[^a-z0-9]/gi, '')}@tuttoitalia.ch`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')}`,
      dt('DTSTART', tt.inizio), dt('DTEND', tt.fine),
      `SUMMARY:${icsTesto(titolo)}`, `LOCATION:${icsTesto(luogo)}`, `DESCRIPTION:${icsTesto(`${dettagli}\n${url}`)}`, `URL:${url}`,
      'END:VEVENT', 'END:VCALENDAR',
    ].join('\r\n')
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `${titolo.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').toLowerCase() || 'evento'}.ics`
    document.body.appendChild(a); a.click(); a.remove()
    setTimeout(() => URL.revokeObjectURL(a.href), 2000)
    setAperto(null)
  }

  function condividi() {
    setAperto(a => (a === 'share' ? null : 'share'))
  }
  // Menu di sistema del telefono (Messaggi, Instagram, Telegram...), come ultima voce della tendina
  const [nativo, setNativo] = useState(false)
  useEffect(() => { setNativo(typeof navigator !== 'undefined' && typeof navigator.share === 'function') }, [])
  async function altreApp() {
    setAperto(null)
    try { await navigator.share({ title: titolo, text: dettagli, url }) } catch { /* annullato: niente */ }
  }

  async function copia() {
    try { await navigator.clipboard.writeText(url) } catch { window.prompt(t.copiaLink, url); return }
    setCopiato(true)
    setTimeout(() => { setCopiato(false); setAperto(null) }, 1500)
  }

  const btn = 'inline-flex items-center justify-center gap-2 h-[44px] px-4 rounded-full border border-white/35 bg-white/10 text-white font-sans font-semibold text-[14px] whitespace-nowrap hover:bg-white/20 transition-colors'
  // z-40: sopra la barra delle sezioni (NavSezioni, z-30, che le copriva), sotto la testata del sito (z-50)
  const menu = 'absolute left-0 top-[calc(100%+8px)] z-40 min-w-[230px] rounded-xl border border-line bg-card p-1.5 shadow-[0_12px_40px_rgba(0,0,0,.25)]'
  const voce = 'flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 font-sans text-[15px] font-medium text-ink text-left hover:bg-ink/5'

  return (
    <div ref={box} className="flex flex-wrap gap-2.5">
      {tt && (
        <div className="relative">
          <button type="button" className={btn} aria-expanded={aperto === 'cal'} aria-haspopup="menu" onClick={() => setAperto(a => (a === 'cal' ? null : 'cal'))}>
            <Ic d={<><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M8 3v4M16 3v4M3.5 10h17M12 13v5M9.5 15.5h5" /></>} />
            {t.calendario}
          </button>
          {aperto === 'cal' && (
            <div role="menu" ref={dentroSchermo} className={menu}>
              {google && <a role="menuitem" href={google} target="_blank" rel="noopener noreferrer" className={voce} onClick={() => setAperto(null)}>{t.googleCal}</a>}
              <button role="menuitem" type="button" className={voce} onClick={scaricaIcs}>{t.fileIcs}</button>
            </div>
          )}
        </div>
      )}
      <div className="relative">
        <button type="button" className={btn} aria-expanded={aperto === 'share'} aria-haspopup="menu" onClick={condividi}>
          <Ic d={<><circle cx="18" cy="5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="19" r="2.5" /><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4" /></>} />
          {t.condividi}
        </button>
        {aperto === 'share' && (
          // allineata a destra del pulsante: sul telefono «Condividi» sta a destra e la tendina non esce dallo schermo
          <div role="menu" ref={dentroSchermo} className={menu.replace('left-0', 'right-0')}>
            <a role="menuitem" href={`https://wa.me/?text=${encodeURIComponent(`${titolo}: ${url}`)}`} target="_blank" rel="noopener noreferrer" className={voce} onClick={() => setAperto(null)}>{t.whatsapp}</a>
            <a role="menuitem" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer" className={voce} onClick={() => setAperto(null)}>Facebook</a>
            <a role="menuitem" href={`mailto:?subject=${encodeURIComponent(titolo)}&body=${encodeURIComponent(`${dettagli}
${url}`)}`} className={voce} onClick={() => setAperto(null)}>{t.email}</a>
            <button role="menuitem" type="button" className={voce} onClick={copia} aria-live="polite">{copiato ? t.linkCopiato : t.copiaLink}</button>
            {nativo && <button role="menuitem" type="button" className={voce} onClick={altreApp}>{t.altreApp}</button>}
          </div>
        )}
      </div>
    </div>
  )
}
