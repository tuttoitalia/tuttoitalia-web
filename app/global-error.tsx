'use client'

// Errore nel browser che manda giu' tutta la pagina (22.10.2026). Al posto del riquadro inglese
// di Next ("This page couldn't load") la pagina si ricarica da sola UNA volta: capita quasi
// sempre mentre il server sostituisce i file di una nuova pubblicazione e al secondo tentativo
// la pagina c'e'. Se l'errore torna entro un minuto, un messaggio nella lingua della pagina.
import { useEffect, useState } from 'react'

const CHIAVE = 'tt-errore-ricarica'

const TESTI: Record<string, { titolo: string; testo: string; ricarica: string; home: string }> = {
  it: { titolo: 'La pagina non si è caricata', testo: 'Riprova tra qualche secondo.', ricarica: 'Ricarica', home: 'Vai alla home' },
  de: { titolo: 'Die Seite konnte nicht geladen werden', testo: 'Bitte versuche es in ein paar Sekunden erneut.', ricarica: 'Neu laden', home: 'Zur Startseite' },
  fr: { titolo: 'La page n’a pas pu être chargée', testo: 'Réessaie dans quelques secondes.', ricarica: 'Recharger', home: 'Accueil' },
  en: { titolo: 'This page couldn’t load', testo: 'Please try again in a few seconds.', ricarica: 'Reload', home: 'Home' },
}

function linguaDaPercorso(p: string) {
  const m = p.match(/^\/(de|fr|en)(\/|$)/)
  return m ? m[1] : 'it'
}

export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  const [lingua, setLingua] = useState('it')
  const [mostra, setMostra] = useState(false)

  useEffect(() => {
    console.error(error)
    setLingua(linguaDaPercorso(window.location.pathname))
    let ultima = 0
    try { ultima = Number(sessionStorage.getItem(CHIAVE)) || 0 } catch {}
    if (Date.now() - ultima > 60_000) {
      try { sessionStorage.setItem(CHIAVE, String(Date.now())) } catch {}
      window.location.reload()
      return
    }
    setMostra(true)
  }, [error])

  const t = TESTI[lingua] ?? TESTI.it
  return (
    <html lang={lingua}>
      <body style={{ margin: 0, fontFamily: 'Roboto, Arial, sans-serif', background: '#fff', color: '#111' }}>
        {mostra && (
          <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
            <div style={{ maxWidth: 420 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.svg" alt="tuttoItalia.ch" style={{ height: 40, marginBottom: 28 }} />
              <h1 style={{ fontSize: 24, margin: '0 0 8px' }}>{t.titolo}</h1>
              <p style={{ fontSize: 16, margin: '0 0 22px', color: '#3c3c3c' }}>{t.testo}</p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button onClick={() => window.location.reload()}
                  style={{ font: 'inherit', fontWeight: 600, background: '#c8102e', color: '#fff', border: 0, borderRadius: 8, padding: '10px 18px', cursor: 'pointer' }}>
                  {t.ricarica}
                </button>
                <a href={lingua === 'it' ? '/' : `/${lingua}/`}
                  style={{ fontWeight: 600, color: '#111', border: '1px solid #e4e1da', borderRadius: 8, padding: '10px 18px', textDecoration: 'none' }}>
                  {t.home}
                </a>
              </div>
            </div>
          </div>
        )}
      </body>
    </html>
  )
}
