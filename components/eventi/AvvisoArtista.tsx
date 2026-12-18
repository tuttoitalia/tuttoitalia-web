'use client'

// Avvisi per artista dei membri: "scrivetemi quando arriva una nuova data di ...".
// Due forme:
//   modo="bottone"  scheda evento, artista gia' noto ("Avvisami per le nuove date di Pupo")
//   modo="box"      in fondo al calendario, riquadro nero con il campo per scrivere l'artista
// Senza account si apre il popup Area membri; la richiesta resta nel sessionStorage e parte
// da sola appena il membro entra (come «Salva articolo»). Le email le manda il cron del
// gestionale (platform src/lib/avvisi-artista.ts); gli avvisi si spengono dall'account.
import { useEffect, useRef, useState } from 'react'
import { leggiMembro } from '@/lib/membro'
import { apriAccesso, ADMIN } from '@/lib/community'

type Lang = 'it' | 'de' | 'fr' | 'en'
const IN_ATTESA = 'avviso-artista-dopo-accesso'
const VALIDITA_MS = 30 * 60 * 1000
const HOME: Record<Lang, string> = { it: '/', de: '/de/', fr: '/fr/', en: '/en/' }

const T: Record<Lang, {
  bottone: (a: string) => string; attivo: (a: string) => string; gestisci: string
  titolo: string; testo: string; iscritto: string; ph: string; attiva: string; ok: (a: string) => string; errore: string
}> = {
  it: {
    bottone: a => `Avvisami per le nuove date di ${a}`, attivo: a => `Avviso attivo: ti scriviamo per ogni nuova data di ${a}`, gestisci: 'Gestisci i tuoi avvisi',
    titolo: 'Non perdere il prossimo concerto', testo: 'Scrivi un artista: ti mandiamo una email appena annunciamo una sua nuova data.', iscritto: 'Serve l’account gratuito di Tuttoitalia: se non sei ancora iscritto, ti chiediamo di registrarti (bastano email e password).',
    ph: 'Artista, per esempio Laura Pausini', attiva: 'Attiva l’avviso', ok: a => `Fatto: ti scriviamo per ogni nuova data di ${a}.`, errore: 'Non è stato possibile attivare l’avviso, riprova tra poco.',
  },
  de: {
    bottone: a => `Benachrichtige mich bei neuen Daten von ${a}`, attivo: a => `Alert aktiv: wir schreiben dir bei jedem neuen Datum von ${a}`, gestisci: 'Alerts verwalten',
    titolo: 'Verpasse das nächste Konzert nicht', testo: 'Gib einen Künstler ein: Wir schicken dir eine E-Mail, sobald wir ein neues Datum ankündigen.', iscritto: 'Dafür brauchst du das kostenlose Tuttoitalia-Konto: Wenn du noch nicht registriert bist, bitten wir dich, dich anzumelden (E-Mail und Passwort genügen).',
    ph: 'Künstler, zum Beispiel Laura Pausini', attiva: 'Alert aktivieren', ok: a => `Erledigt: Wir schreiben dir bei jedem neuen Datum von ${a}.`, errore: 'Der Alert konnte nicht aktiviert werden, bitte später nochmals versuchen.',
  },
  fr: {
    bottone: a => `Préviens-moi des nouvelles dates de ${a}`, attivo: a => `Alerte active : nous t’écrivons à chaque nouvelle date de ${a}`, gestisci: 'Gérer tes alertes',
    titolo: 'Ne rate pas le prochain concert', testo: 'Écris un artiste : nous t’envoyons un e-mail dès que nous annonçons une nouvelle date.', iscritto: 'Il faut le compte gratuit Tuttoitalia : si tu n’es pas encore inscrit, nous te demanderons de t’inscrire (un e-mail et un mot de passe suffisent).',
    ph: 'Artiste, par exemple Laura Pausini', attiva: 'Activer l’alerte', ok: a => `C’est fait : nous t’écrivons à chaque nouvelle date de ${a}.`, errore: 'Impossible d’activer l’alerte, réessaie dans un moment.',
  },
  en: {
    bottone: a => `Alert me about new dates for ${a}`, attivo: a => `Alert on: we will write to you about every new date for ${a}`, gestisci: 'Manage your alerts',
    titolo: 'Don’t miss the next concert', testo: 'Type an artist: we will email you as soon as we announce a new date.', iscritto: 'You need a free Tuttoitalia account: if you are not registered yet, we will ask you to sign up (just an email and a password).',
    ph: 'Artist, for example Laura Pausini', attiva: 'Turn on the alert', ok: a => `Done: we will write to you about every new date for ${a}.`, errore: 'The alert could not be turned on, please try again shortly.',
  },
}

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim()

function inAttesa(): string | null {
  try {
    const v = JSON.parse(sessionStorage.getItem(IN_ATTESA) || 'null')
    return v && typeof v.artista === 'string' && Date.now() - v.at < VALIDITA_MS ? v.artista : null
  } catch { return null }
}

function Campanella({ piena }: { piena?: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill={piena ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" />
    </svg>
  )
}

export default function AvvisoArtista({ modo, artista: artistaFisso = '', lang: l }: { modo: 'bottone' | 'box'; artista?: string; lang: string }) {
  const lang = ((['it', 'de', 'fr', 'en'] as const).includes(l as Lang) ? l : 'it') as Lang
  const t = T[lang]
  const [testo, setTesto] = useState('')
  const [loggato, setLoggato] = useState(true)   // finche' non si sa, niente avviso «devi iscriverti»
  const [attivo, setAttivo] = useState(false)      // bottone: avviso gia' acceso per questo artista
  const [fatto, setFatto] = useState<string | null>(null)
  const [errore, setErrore] = useState(false)
  const [busy, setBusy] = useState(false)

  const invia = async (artista: string, token: string) => {
    setBusy(true); setErrore(false)
    try {
      const r = await fetch(`${ADMIN}/api/pubblico/eventi/miei`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ artista }),
      })
      if (!r.ok) throw new Error()
      setFatto(artista); setAttivo(true); setTesto('')
    } catch { setErrore(true) } finally { setBusy(false) }
  }
  const inviaRef = useRef(invia)
  inviaRef.current = invia

  useEffect(() => {
    const agg = () => {
      const m = leggiMembro()
      setLoggato(!!m)
      if (!m) { setAttivo(false); return }
      const att = inAttesa()
      // Appena entrato dal popup: parte la richiesta che aveva fatto (solo il componente giusto)
      if (att && (modo === 'box' || norm(att) === norm(artistaFisso))) {
        try { sessionStorage.removeItem(IN_ATTESA) } catch { /* */ }
        inviaRef.current(att, m.token)
        return
      }
      if (modo === 'bottone' && artistaFisso) {
        fetch(`${ADMIN}/api/pubblico/eventi/miei`, { headers: { Authorization: `Bearer ${m.token}` } })
          .then(r => r.ok ? r.json() : { avvisi: [] })
          .then(d => setAttivo((d.avvisi || []).some((a: { artista: string; luogo: string | null }) => !a.luogo && norm(a.artista) === norm(artistaFisso))))
          .catch(() => {})
      }
    }
    agg()
    window.addEventListener('membro', agg)
    return () => window.removeEventListener('membro', agg)
  }, [modo, artistaFisso])

  const chiedi = (artista: string) => {
    const a = artista.trim()
    if (a.length < 2 || busy) return
    const m = leggiMembro()
    if (m) { invia(a, m.token); return }
    try { sessionStorage.setItem(IN_ATTESA, JSON.stringify({ artista: a, at: Date.now() })) } catch { /* */ }
    apriAccesso('registra', { tipo: 'servizio', s: 'artista', nome: a })
  }

  const linkAccount = `${HOME[lang]}account?tab=eventi`

  if (modo === 'bottone') {
    if (!artistaFisso) return null
    return attivo ? (
      <p className="mt-5 font-sans text-[14px] text-corpo inline-flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="inline-flex items-center gap-1.5 text-[#0a7343] dark:text-[rgb(var(--ev-verde))] font-semibold"><Campanella piena />{t.attivo(artistaFisso)}</span>
        <a href={linkAccount} className="underline underline-offset-2 hover:no-underline">{t.gestisci}</a>
      </p>
    ) : (
      <div className="mt-5">
        <button type="button" onClick={() => chiedi(artistaFisso)} disabled={busy}
          className="inline-flex items-center gap-2 h-[40px] px-4 rounded-full border border-line bg-card text-ink font-sans font-semibold text-[14px] hover:border-ink transition-colors disabled:opacity-60">
          <Campanella />{t.bottone(artistaFisso)}
        </button>
        {errore && <p className="font-sans text-[13px] text-primary mt-2">{t.errore}</p>}
      </div>
    )
  }

  return (
    <section className="container-tt mt-12">
      {/* rosso arancio vivo al posto del nero (Cirano, 21.10.2026) */}
      <div className="bg-gradient-to-br from-[#f2501c] to-[#d4241f] text-white rounded-[22px] p-6 sm:p-9 shadow-[0_18px_40px_-22px_rgba(212,36,31,.7)] grid md:grid-cols-[1fr_minmax(0,460px)] gap-5 md:gap-8 items-center">
        <div>
          <h2 className="font-sans font-extrabold text-[24px] sm:text-[28px] tracking-[-.02em] leading-tight">{t.titolo}</h2>
          <p className="font-sans font-medium text-[15px] text-white/95 mt-2">{t.testo}</p>
          {!loggato && <p className="font-sans text-[13.5px] text-white/85 mt-1.5">{t.iscritto}</p>}
        </div>
        <div>
          {fatto ? (
            <p className="font-sans text-[15px] text-white">
              <span className="inline-flex items-center gap-2 font-semibold"><Campanella piena />{t.ok(fatto)}</span>{' '}
              <a href={linkAccount} className="underline underline-offset-2 text-white hover:text-white/85">{t.gestisci}</a>
            </p>
          ) : (
            <form onSubmit={ev => { ev.preventDefault(); chiedi(testo) }} className="flex flex-col sm:flex-row gap-2">
              <input value={testo} onChange={ev => setTesto(ev.target.value)} placeholder={t.ph} aria-label={t.ph} maxLength={80}
                className="shrink-0 sm:flex-1 min-w-0 h-[52px] min-h-[52px] rounded-full bg-white text-[#121212] placeholder:text-[#6f6a60] px-5 text-[16px] outline-none focus:ring-2 focus:ring-[#121212]/40" />
              <button type="submit" disabled={busy || testo.trim().length < 2}
                className="shrink-0 h-[52px] px-6 rounded-full bg-[#121212] text-white font-sans font-bold text-[14.5px] whitespace-nowrap hover:bg-black disabled:opacity-70 inline-flex items-center justify-center gap-2">
                <Campanella />{t.attiva}
              </button>
            </form>
          )}
          {errore && <p className="font-sans font-semibold text-[13px] text-white mt-2">{t.errore}</p>}
        </div>
      </div>
    </section>
  )
}
