'use client'

// Riquadro "Avvisami quando ... suona vicino a me" delle pagine /artisti/<slug>.
// Al massimo due clic: "In Svizzera", "In Italia" e "Ovunque" attivano l'avviso al primo clic;
// "Nella mia citta'" apre le citta' e il secondo clic lo attiva. La citta' scelta resta nel
// browser: la volta dopo compare gia' come prima scelta ("A Zurigo"), un clic solo.
// Serve l'account gratuito (stesso avviso di AvvisoArtista, tabella membro_avvisi_artista):
// senza account si apre il popup Area membri e la scelta parte da sola appena il membro entra.
// Le email le manda il cron del gestionale (platform src/lib/avvisi-artista.ts), anche per le
// nuove date lette dalle fonti ufficiali del tour.
import { useEffect, useRef, useState } from 'react'
import { leggiMembro } from '@/lib/membro'
import { apriAccesso, ADMIN } from '@/lib/community'
import { nomeCittaFiltro, nomePaese } from '@/lib/eventi-i18n'

type Lang = 'it' | 'de' | 'fr' | 'en'
type Scelta = { luogo: string | null; paese: string | null }
type Attivo = Scelta & { id: string }

const IN_ATTESA = 'avviso-tour-dopo-accesso'
const CITTA_SALVATA = 'tt-citta-avvisi'
const VALIDITA_MS = 30 * 60 * 1000
const HOME: Record<Lang, string> = { it: '/', de: '/de/', fr: '/fr/', en: '/en/' }
// Citta' svizzere proposte sempre (nome italiano: e' quello che si salva)
const CITTA_CH = ['Zurigo', 'Basilea', 'Berna', 'Ginevra', 'Losanna', 'Lugano', 'Lucerna', 'San Gallo', 'Winterthur', 'Zugo']

const T: Record<Lang, {
  occhiello: string; titolo: (a: string) => string; testo: string
  citta: string; svizzera: string; italia: string; ovunque: string; aCitta: (c: string) => string
  scegli: string; altra: string; ok: string; annulla: string
  attivo: (a: string, dove: string) => string; ovunqueDove: string; inPaese: (p: string) => string
  altroLuogo: string; gestisci: string; account: string; errore: string; spegni: string
}> = {
  it: {
    occhiello: 'Avviso concerti', titolo: a => `Non perdere ${a} dal vivo`,
    testo: 'Scegli dove: ti scriviamo appena viene annunciata una nuova data. Gratis, lo spegni quando vuoi.',
    citta: 'Nella mia città', svizzera: 'In Svizzera', italia: 'In Italia', ovunque: 'Ovunque nel mondo', aCitta: c => `A ${c}`,
    scegli: 'Scegli la tua città', altra: 'Altra città', ok: 'Attiva', annulla: 'Indietro',
    attivo: (a, d) => `Avviso attivo: ti scriviamo quando ${a} annuncia una data ${d}.`, ovunqueDove: 'ovunque nel mondo', inPaese: p => `in ${p}`,
    altroLuogo: 'Aggiungi un altro luogo', gestisci: 'Gestisci i tuoi avvisi', account: 'Serve l’account gratuito di Tuttoitalia: se non sei iscritto ti chiediamo email e password, poi l’avviso si attiva da solo.',
    errore: 'Non è stato possibile attivare l’avviso, riprova tra poco.', spegni: 'Spegni',
  },
  de: {
    occhiello: 'Konzert-Alert', titolo: a => `Verpasse ${a} live nicht`,
    testo: 'Wähle wo: Wir schreiben dir, sobald ein neuer Termin angekündigt wird. Kostenlos und jederzeit abschaltbar.',
    citta: 'In meiner Stadt', svizzera: 'In der Schweiz', italia: 'In Italien', ovunque: 'Weltweit', aCitta: c => `In ${c}`,
    scegli: 'Wähle deine Stadt', altra: 'Andere Stadt', ok: 'Aktivieren', annulla: 'Zurück',
    attivo: (a, d) => `Alert aktiv: Wir schreiben dir, wenn ${a} einen Termin ${d} ankündigt.`, ovunqueDove: 'irgendwo auf der Welt', inPaese: p => `in ${p}`,
    altroLuogo: 'Weiteren Ort hinzufügen', gestisci: 'Alerts verwalten', account: 'Dafür brauchst du das kostenlose Tuttoitalia-Konto: Falls du noch keins hast, fragen wir nach E-Mail und Passwort, danach wird der Alert automatisch aktiviert.',
    errore: 'Der Alert konnte nicht aktiviert werden, bitte später nochmals versuchen.', spegni: 'Abschalten',
  },
  fr: {
    occhiello: 'Alerte concerts', titolo: a => `Ne rate pas ${a} en concert`,
    testo: 'Choisis où : nous t’écrivons dès qu’une nouvelle date est annoncée. Gratuit, tu l’arrêtes quand tu veux.',
    citta: 'Dans ma ville', svizzera: 'En Suisse', italia: 'En Italie', ovunque: 'Partout dans le monde', aCitta: c => `À ${c}`,
    scegli: 'Choisis ta ville', altra: 'Autre ville', ok: 'Activer', annulla: 'Retour',
    attivo: (a, d) => `Alerte active : nous t’écrivons quand ${a} annonce une date ${d}.`, ovunqueDove: 'partout dans le monde', inPaese: p => `en ${p}`,
    altroLuogo: 'Ajouter un autre lieu', gestisci: 'Gérer tes alertes', account: 'Il faut le compte gratuit Tuttoitalia : si tu n’es pas inscrit, nous te demandons un e-mail et un mot de passe, puis l’alerte s’active toute seule.',
    errore: 'Impossible d’activer l’alerte, réessaie dans un moment.', spegni: 'Arrêter',
  },
  en: {
    occhiello: 'Concert alert', titolo: a => `Don’t miss ${a} live`,
    testo: 'Choose where: we will email you as soon as a new date is announced. Free, turn it off any time.',
    citta: 'In my city', svizzera: 'In Switzerland', italia: 'In Italy', ovunque: 'Anywhere in the world', aCitta: c => `In ${c}`,
    scegli: 'Choose your city', altra: 'Other city', ok: 'Turn on', annulla: 'Back',
    attivo: (a, d) => `Alert on: we will email you when ${a} announces a date ${d}.`, ovunqueDove: 'anywhere in the world', inPaese: p => `in ${p}`,
    altroLuogo: 'Add another place', gestisci: 'Manage your alerts', account: 'You need a free Tuttoitalia account: if you are not registered we ask for an email and a password, then the alert turns on by itself.',
    errore: 'The alert could not be turned on, please try again shortly.', spegni: 'Turn off',
  },
}

const norm = (s: string | null | undefined) => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim()
const stessa = (a: Scelta, b: Scelta) => norm(a.luogo) === norm(b.luogo) && norm(a.paese) === norm(b.paese)

function leggi<T>(k: string, store: 'local' | 'session'): T | null {
  try { return JSON.parse((store === 'local' ? localStorage : sessionStorage).getItem(k) || 'null') } catch { return null }
}
function scrivi(k: string, v: unknown, store: 'local' | 'session') {
  try { (store === 'local' ? localStorage : sessionStorage).setItem(k, JSON.stringify(v)) } catch { /* modalita' privata */ }
}

function Icona({ tipo }: { tipo: 'campana' | 'pin' | 'globo' | 'ok' }) {
  const p = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true }
  if (tipo === 'pin') return <svg {...p}><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>
  if (tipo === 'globo') return <svg {...p}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></svg>
  if (tipo === 'ok') return <svg {...p} strokeWidth={2.5}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
  return <svg {...p}><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" /></svg>
}

const chip = 'inline-flex items-center gap-2 min-h-[46px] px-4 sm:px-5 rounded-full font-sans font-semibold text-[15px] transition-all duration-200 disabled:opacity-60'
const chipChiaro = `${chip} bg-white text-[#0b2a1c] shadow-[0_6px_18px_-8px_rgba(0,0,0,.45)] hover:-translate-y-[1px] hover:shadow-[0_10px_24px_-10px_rgba(0,0,0,.55)]`
const chipVetro = `${chip} bg-white/10 text-white ring-1 ring-white/35 hover:bg-white/20 hover:ring-white/60`

export default function AvvisoTour({ artista, lang: l, cittaTour = [] }: {
  artista: string
  lang: string
  /** Citta' delle prossime date dell'artista (nomi italiani), proposte fra le prime. */
  cittaTour?: string[]
}) {
  const lang = ((['it', 'de', 'fr', 'en'] as const).includes(l as Lang) ? l : 'it') as Lang
  const t = T[lang]
  const [loggato, setLoggato] = useState(true)
  const [attivi, setAttivi] = useState<Attivo[]>([])
  const [appena, setAppena] = useState<Scelta | null>(null)
  const [apriCitta, setApriCitta] = useState(false)
  const [altra, setAltra] = useState('')
  const [miaCitta, setMiaCitta] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [errore, setErrore] = useState(false)

  const invia = async (s: Scelta, token: string) => {
    setBusy(true); setErrore(false)
    try {
      const r = await fetch(`${ADMIN}/api/pubblico/eventi/miei`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ artista, luogo: s.luogo, paese: s.paese }),
      })
      const d = await r.json().catch(() => ({}))
      if (!r.ok || !d.id) throw new Error()
      setAttivi(a => (a.some(x => stessa(x, s)) ? a : [...a, { ...s, id: d.id }]))
      setAppena(s); setApriCitta(false); setAltra('')
      if (s.luogo) { scrivi(CITTA_SALVATA, s.luogo, 'local'); setMiaCitta(s.luogo) }
    } catch { setErrore(true) } finally { setBusy(false) }
  }
  const inviaRef = useRef(invia)
  inviaRef.current = invia

  useEffect(() => {
    setMiaCitta(leggi<string>(CITTA_SALVATA, 'local'))
    const agg = () => {
      const m = leggiMembro()
      setLoggato(!!m)
      if (!m) { setAttivi([]); return }
      // Appena entrato dal popup: parte la scelta fatta prima dell'accesso
      const att = leggi<Scelta & { artista: string; at: number }>(IN_ATTESA, 'session')
      if (att && norm(att.artista) === norm(artista) && Date.now() - att.at < VALIDITA_MS) {
        try { sessionStorage.removeItem(IN_ATTESA) } catch { /* */ }
        inviaRef.current({ luogo: att.luogo, paese: att.paese }, m.token)
      }
      fetch(`${ADMIN}/api/pubblico/eventi/miei`, { headers: { Authorization: `Bearer ${m.token}` } })
        .then(r => (r.ok ? r.json() : { avvisi: [] }))
        .then(d => setAttivi((d.avvisi || [])
          .filter((a: { artista: string }) => norm(a.artista) === norm(artista))
          .map((a: Attivo) => ({ id: a.id, luogo: a.luogo || null, paese: a.paese || null }))))
        .catch(() => {})
    }
    agg()
    window.addEventListener('membro', agg)
    return () => window.removeEventListener('membro', agg)
  }, [artista])

  const scegli = (s: Scelta) => {
    if (busy) return
    const m = leggiMembro()
    if (m) { invia(s, m.token); return }
    scrivi(IN_ATTESA, { ...s, artista, at: Date.now() }, 'session')
    if (s.luogo) { scrivi(CITTA_SALVATA, s.luogo, 'local') }
    apriAccesso('registra', { tipo: 'servizio', s: 'tour' })
  }

  const spegni = async (a: Attivo) => {
    const m = leggiMembro()
    if (!m) return
    const r = await fetch(`${ADMIN}/api/pubblico/eventi/miei?avviso=${a.id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${m.token}` } }).catch(() => null)
    if (r?.ok) { setAttivi(x => x.filter(y => y.id !== a.id)); if (appena && stessa(appena, a)) setAppena(null) }
  }

  const dove = (s: Scelta) => s.luogo ? t.aCitta(nomeCittaFiltro(s.luogo, lang)).replace(/^./, c => c.toLowerCase())
    : s.paese ? t.inPaese(nomePaese(s.paese, lang)) : t.ovunqueDove
  const eAttivo = (s: Scelta) => attivi.some(a => stessa(a, s))
  const citta = [...new Set([...(miaCitta ? [miaCitta] : []), ...cittaTour, ...CITTA_CH])].slice(0, 14)
  const linkAccount = `${HOME[lang]}account?tab=eventi`

  const Bottone = ({ s, testo, icona, chiaro }: { s: Scelta; testo: string; icona: 'pin' | 'globo'; chiaro?: boolean }) => {
    const on = eAttivo(s)
    return (
      <button type="button" onClick={() => !on && scegli(s)} disabled={busy} aria-pressed={on}
        className={on ? `${chip} bg-[#f5c542] text-[#0b2a1c]` : chiaro ? chipChiaro : chipVetro}>
        <Icona tipo={on ? 'ok' : icona} />{testo}
      </button>
    )
  }

  return (
    <section aria-labelledby="avviso-tour-titolo" className="mt-10">
      <div className="relative overflow-hidden rounded-[26px] bg-[radial-gradient(120%_140%_at_0%_0%,#1f9d64_0%,#0b5c37_45%,#062a1a_100%)] text-white p-6 sm:p-10 shadow-[0_30px_60px_-30px_rgba(6,42,26,.85)]">
        {/* alone decorativo */}
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 w-[320px] h-[320px] rounded-full bg-[#f5c542]/15 blur-3xl" />
        <div className="relative">
          <p className="inline-flex items-center gap-2 font-sans text-[12.5px] font-bold uppercase tracking-[.14em] text-[#f5c542]">
            <Icona tipo="campana" />{t.occhiello}
          </p>
          <h2 id="avviso-tour-titolo" className="font-cooper font-bold text-[28px] leading-[34px] sm:text-[38px] sm:leading-[44px] tracking-[-.02em] mt-2 max-w-[760px]">{t.titolo(artista)}</h2>
          <p className="font-sans text-[16px] sm:text-[17px] leading-[26px] text-white/90 mt-2 max-w-[680px]">{t.testo}</p>

          {!apriCitta ? (
            <div className="mt-6 flex flex-wrap gap-2.5">
              {miaCitta
                ? <Bottone s={{ luogo: miaCitta, paese: null }} testo={t.aCitta(nomeCittaFiltro(miaCitta, lang))} icona="pin" chiaro />
                : null}
              <button type="button" onClick={() => setApriCitta(true)} disabled={busy} className={miaCitta ? chipVetro : chipChiaro}>
                <Icona tipo="pin" />{miaCitta ? t.altra : t.citta}
              </button>
              <Bottone s={{ luogo: null, paese: 'Svizzera' }} testo={t.svizzera} icona="pin" chiaro={!miaCitta} />
              <Bottone s={{ luogo: null, paese: 'Italia' }} testo={t.italia} icona="pin" />
              <Bottone s={{ luogo: null, paese: null }} testo={t.ovunque} icona="globo" />
            </div>
          ) : (
            <div className="mt-6">
              <p className="font-sans text-[14px] font-semibold text-white/90 mb-3">{t.scegli}</p>
              <div className="flex flex-wrap gap-2.5">
                {citta.map(c => <Bottone key={c} s={{ luogo: c, paese: null }} testo={nomeCittaFiltro(c, lang)} icona="pin" chiaro />)}
              </div>
              <form onSubmit={e => { e.preventDefault(); const c = altra.trim(); if (c.length >= 2) scegli({ luogo: c, paese: null }) }}
                className="mt-3 flex flex-wrap gap-2.5 items-center">
                <input value={altra} onChange={e => setAltra(e.target.value)} placeholder={t.altra} aria-label={t.altra} maxLength={60}
                  className="h-[46px] w-full sm:w-[240px] rounded-full bg-white/10 ring-1 ring-white/35 focus:ring-white px-5 text-[16px] text-white placeholder:text-white/70 outline-none" />
                <button type="submit" disabled={busy || altra.trim().length < 2} className={chipChiaro}>{t.ok}</button>
                <button type="button" onClick={() => setApriCitta(false)} className="font-sans text-[15px] font-semibold text-white underline underline-offset-4 hover:text-white/85 ml-1">{t.annulla}</button>
              </form>
            </div>
          )}

          {appena && (
            <p role="status" className="mt-5 inline-flex items-start gap-2 rounded-2xl bg-white/[.12] ring-1 ring-white/25 px-4 py-3 font-sans text-[15px] leading-[22px]">
              <span className="text-[#f5c542] mt-0.5"><Icona tipo="ok" /></span>
              <span>{t.attivo(artista, dove(appena))} <a href={linkAccount} className="underline underline-offset-2 font-semibold">{t.gestisci}</a></span>
            </p>
          )}
          {attivi.length > 0 && !appena && (
            <ul className="mt-5 flex flex-wrap gap-2">
              {attivi.map(a => (
                <li key={a.id} className="inline-flex items-center gap-2 rounded-full bg-white/[.12] ring-1 ring-white/25 pl-3.5 pr-1.5 py-1.5 font-sans text-[14px]">
                  <span className="text-[#f5c542]"><Icona tipo="campana" /></span>{dove(a)}
                  <button type="button" onClick={() => spegni(a)} className="rounded-full px-2.5 py-1 text-[13px] font-semibold hover:bg-white/15">{t.spegni}</button>
                </li>
              ))}
            </ul>
          )}
          {errore && <p className="font-sans font-semibold text-[14px] text-white mt-3">{t.errore}</p>}
          {!loggato && <p className="font-sans text-[13.5px] leading-5 text-white/85 mt-5 max-w-[680px]">{t.account}</p>}
        </div>
      </div>
    </section>
  )
}
