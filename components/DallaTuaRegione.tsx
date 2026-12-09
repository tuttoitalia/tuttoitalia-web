'use client'

import { colonneGriglia } from '@/lib/griglia'
import { useEffect, useState, type CSSProperties } from 'react'
import Link from '@/components/Link'
import { LEGGI, type Lang } from '@/lib/i18n'
import { type Zona, type ZonaFascia, ZONE, ZONA_LABEL, DALLA_TUA_REGIONE, DALL_ITALIA, LA_TUA_ZONA, CANTONE_ZONA, zonaDaCap, zonaDaProfilo, isZona } from '@/lib/regioni'
import { leggiMembro } from '@/lib/membro'
import { imgProps, sizesCover } from '@/lib/img'
import { sfondoSfocato } from '@/lib/foto-card'
import { SS_KEY, LS_AUTO, LS_POS, FUSI_ITALIA } from '@/lib/zona-head'
import { type Coord, distanzaKm } from '@/lib/luoghi-coord'
import PannelloZona from '@/components/PannelloZona'
import { comuneUfficiale } from '@/lib/nomi-comuni'

// Card leggera (niente body): solo cio' che serve alla fascia.
// geo = coordinate dei luoghi citati nel titolo (lib/luoghi-coord.ts), per l'ordine per vicinanza.
// pos = ritaglio per la card 4:5 (da tablet in su), posM = per la 16:13 del telefono.
// evidenza: scelta nella Regia del sito, 'fissa' (sempre visibile, in testa) o 'rotazione' (sempre fra quelle che girano).
// zoom della card: sotto il 100% con la foto intera e lo sfondo sfocato (Cirano, 09.12.2026)
const zoomRegione = (a: { zoom?: number | null; intera?: number | null; thumb: string | null }): CSSProperties => a.intera && a.thumb
  ? { objectFit: 'contain', scale: String(a.intera), backgroundImage: sfondoSfocato(a.thumb), backgroundSize: 'cover', backgroundPosition: 'center' }
  : a.zoom ? { scale: String(a.zoom) } : {}

export type CardRegione = { evidenza?: 'fissa' | 'rotazione'; id: string; slug: string; title: string; thumb: string | null; category_name: string | null; pos?: string | null; posM?: string | null; pos43?: string | null; arM?: string | null; zoom?: number | null; intera?: number | null; alza?: number | null; geo?: Coord[]; fr?: number | null; data?: string | null; luogo?: string | null; locale?: boolean }

// Posizione scritta dal lettore (CAP o localita), salvata in localStorage (LS_POS).
type Posizione = { z: ZonaFascia; lat: number; lon: number; label: string }

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'

// Etichetta "rilevato dal tuo indirizzo IP" per l'indicatore di posizione.
const ITALIA: Record<Lang, string> = { it: 'Italia', de: 'Italien', fr: 'Italie', en: 'Italy' }
const DAL_FUSO: Record<Lang, string> = {
  it: "Dal fuso orario del dispositivo", de: 'Anhand der Zeitzone deines Geräts', fr: 'Selon le fuseau horaire de ton appareil', en: "From your device's time zone",
}
const MODIFICA: Record<Lang, string> = { it: 'Modifica posizione', de: 'Standort ändern', fr: 'Modifier la position', en: 'Change location' }
const SCEGLI_CAP: Record<Lang, string> = { it: 'Scegli il CAP', de: 'PLZ wählen', fr: 'Choisir le NPA', en: 'Choose postcode' }
// Riquadro della zona su telefono (variante C, Cirano 28.10.2026): CAP sopra, comune sotto.
function capComune(label: string): [string, string] {
  const m = label.trim().match(/^(\d{4,5})\s+(.+)$/)
  return m ? [m[1], m[2]] : ['', label.trim()]
}
const SCELTA_DA_TE: Record<Lang, string> = { it: 'Posizione scelta da te', de: 'Von dir gewählter Standort', fr: 'Position choisie par toi', en: 'Location chosen by you' }
const DAL_TUO_IP: Record<Lang, string> = {
  it: 'Rilevato dal tuo indirizzo IP', de: 'Anhand deiner IP-Adresse', fr: 'Selon ton adresse IP', en: 'From your IP address',
}

function leggiPosizione(): Posizione | null {
  try {
    const p = JSON.parse(localStorage.getItem(LS_POS) || 'null')
    return p && (isZona(p.z) || p.z === 'italia') && Number.isFinite(p.lat) && Number.isFinite(p.lon) ? p : null
  } catch { return null }
}

// CAP (4 cifre = Svizzera, 5 = Italia) o nome di localita -> posizione, con OpenStreetMap
// (Nominatim). Si chiama solo quando il lettore conferma il modulo.
async function cercaPosizione(testo: string, lang: Lang): Promise<Posizione | null> {
  const t = testo.trim()
  const q = new URLSearchParams({ format: 'jsonv2', addressdetails: '1', limit: '1', 'accept-language': lang })
  if (/^\d{4}$/.test(t)) { q.set('postalcode', t); q.set('countrycodes', 'ch') }
  else if (/^\d{5}$/.test(t)) { q.set('postalcode', t); q.set('countrycodes', 'it') }
  else { const uff = comuneUfficiale(t); q.set('q', uff ? `${uff}, Schweiz` : t); q.set('countrycodes', uff ? 'ch' : 'ch,it') } // Zurigo, Lucerna, Genf: nome ufficiale
  const r = await fetch(`https://nominatim.openstreetmap.org/search?${q}`)
  if (!r.ok) return null
  const g = (await r.json())?.[0]
  if (!g) return null
  const a = g.address || {}
  const paese = String(a.country_code || '').toLowerCase()
  const cap = String(a.postcode || (/^\d{4,5}$/.test(t) ? t : ''))
  let z: ZonaFascia | null = null
  if (paese === 'it' || paese === 'sm' || paese === 'va') z = 'italia'
  else if (paese === 'ch') {
    const cantone = String(a['ISO3166-2-lvl4'] || '').replace(/^CH-/i, '').toUpperCase()
    // Grigioni: le valli italofone (Poschiavo, Bregaglia, Mesolcina) si riconoscono dal CAP
    z = (cantone === 'GR' && cap) || !CANTONE_ZONA[cantone] ? zonaDaCap(cap) : CANTONE_ZONA[cantone]
  }
  if (!z) return null
  const nome = a.city || a.town || a.village || a.municipality || a.suburb || String(g.display_name || '').split(',')[0]
  return { z, lat: Number(g.lat), lon: Number(g.lon), label: [cap, nome].filter(Boolean).join(' ') }
}

// Con una posizione scelta: prima le notizie dei luoghi piu' vicini, poi quelle senza
// luogo riconosciuto (nell'ordine per data in cui arrivano).
// Telefono (Cirano, 03.11.2026, simulazione C https://claude.ai/artifact/G2jeeGx8Gcpx1fHziZxR6h, senza data):
// card circa il 30% piu' piccole in un riquadro chiaro, foto con la localita' in basso a destra, rubrica in rosso
// e titolo su tre righe fisse (card tutte alte uguali). Si vede una card intera e quasi meta' della seguente;
// i puntini sotto dicono a che card sei.
function CaroselloMobile({ cards }: { cards: CardRegione[] }) {
  const [attiva, setAttiva] = useState(0)
  return (
    <div className="sm:hidden">
      <div onScroll={e => { const t = e.currentTarget; const w = t.firstElementChild?.getBoundingClientRect().width || 1; setAttiva(Math.min(cards.length - 1, Math.round(t.scrollLeft / (w + 10)))) }}
        className="-mx-4 flex gap-2.5 overflow-x-auto snap-x snap-mandatory scroll-pl-4 px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {cards.map((a, i) => (
          <Link key={a.id} href={`/news/${a.slug}`} className="group flex w-[58vw] max-w-[218px] flex-none snap-start self-start flex-col rounded-2xl bg-[#f7f5f1] dark:bg-[#202226] p-1.5 pb-2.5">
            <span className="relative block aspect-[16/11] overflow-hidden rounded-[11px] bg-night">
              {a.thumb && (
                // eslint-disable-next-line @next/next/no-img-element
                <img {...imgProps(a.thumb, '58vw', [240, 320, 480])} alt="" loading={i === 0 ? 'eager' : 'lazy'} decoding="async"
                  className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: a.pos43 || '50% 22%', ...zoomRegione(a), ...(a.zoom ? { transformOrigin: a.pos43 || '50% 22%' } : {}) }} />
              )}
              {a.luogo && <span className="absolute bottom-1.5 right-1.5 rounded-[7px] bg-[rgba(17,17,17,.78)] px-[7px] py-0.5 font-sans text-[10.5px] font-semibold text-white">{a.luogo}</span>}
            </span>
            <span className="px-[5px]">
              {a.category_name && (
                <span className="mt-2.5 block font-sans text-[10px] font-bold uppercase tracking-[.13em] text-primary">{a.category_name.replace(/\s*\([^)]*\)\s*$/, '')}</span>
              )}
              <h3 className="mt-0.5 font-cooper text-[15px] font-bold leading-[1.25] text-ink line-clamp-3 group-hover:text-primary">{a.title}</h3>
            </span>
          </Link>
        ))}
      </div>
      {cards.length > 1 && (
        <div className="mt-2 flex justify-center gap-[5px]" aria-hidden>
          {cards.map((a, i) => <span key={a.id} className={`h-[5px] rounded-full transition-all ${i === attiva ? 'w-4 bg-ink' : 'w-[5px] bg-line'}`} />)}
        </div>
      )}
    </div>
  )
}

function perVicinanza(cards: CardRegione[], p: Posizione | null): CardRegione[] {
  if (!p) return cards
  const dist = (c: CardRegione) => c.geo?.length ? Math.min(...c.geo.map(g => distanzaKm([p.lat, p.lon], g))) : Infinity
  return cards.map((c, i) => ({ c, i, d: dist(c) })).sort((a, b) => a.d - b.d || a.i - b.i).map(x => x.c)
}

// Rotazione a giri (Cirano, 09.11.2026): 15 notizie in tre gruppi da 5. A ogni caricamento si passa al
// gruppo seguente, cosi' chi aggiorna tre volte vede tre volte 5 notizie diverse. Prima le scelte «In rotazione»
// della Regia, poi le automatiche della zona fino a 15. Le «Fisse» restano in testa a ogni giro e il gruppo
// si accorcia di conseguenza. Con piu' scelte in rotazione i giri aumentano. Il giro si conta in localStorage
// (LS_GIRO); l'HTML statico mostra il primo gruppo.
function alterna<T>(a: T[], b: T[]): T[] {
  const out: T[] = []
  for (let i = 0; i < Math.max(a.length, b.length); i++) { if (i < a.length) out.push(a[i]); if (i < b.length) out.push(b[i]) }
  return out
}
const GIRI = 3
const LS_GIRO = 'regione-giro'
function ruota(cards: CardRegione[], posti: number, inRotazione: number, giro: number | null): CardRegione[] {
  if (posti <= 0) return []
  const giri = Math.max(GIRI, Math.ceil(inRotazione / posti))
  const pool = cards.slice(0, posti * giri)
  if (pool.length <= posti) return pool
  const n = Math.min(giri, Math.ceil(pool.length / posti))
  const g = (giro ?? 0) % n
  const gruppo = pool.slice(g * posti, g * posti + posti)
  // ultimo gruppo incompleto: si riempie con le prime, senza doppioni
  for (const c of pool) { if (gruppo.length >= posti) break; if (!gruppo.includes(c)) gruppo.push(c) }
  return gruppo
}

// Zona decisa (menu, profilo o posizione scelta): da qui in poi il geo IP ancora in volo non la tocca piu'.
function mostra(z: ZonaFascia) {
  document.documentElement.removeAttribute('data-zona-provvisoria')
  document.documentElement.removeAttribute('data-zona-auto')
  document.documentElement.setAttribute('data-zona', z)
}

// Fascia «Dalla tua regione» in cima alla home. Le tre zone svizzere (piu' la fascia
// «Dall'Italia» per chi si collega dall'Italia) sono gia' nell'HTML statico; quale si vede lo decide l'attributo data-zona messo dallo script nel <head> (lib/zona-head.ts).
// Se non si risolve nessuna zona, o una zona non ha notizie locali, non compare nulla.
export default function DallaTuaRegione({ lang, perZona, quante = 4 }: { lang: Lang; perZona: Record<ZonaFascia, CardRegione[]>; quante?: number }) {
  // Posizione rilevata dall'IP, solo da mostrare (come "Dal tuo indirizzo IP" di Google).
  const [luogo, setLuogo] = useState('')
  // Zona scelta a mano (Cirano, 27.10.2026): la pillola mostra solo la regione, senza CAP o citta'
  const [neutro, setNeutro] = useState(false)
  useEffect(() => { try { if (isZona(sessionStorage.getItem(SS_KEY)) && !leggiPosizione()) setNeutro(true) } catch {} }, [])
  // Posizione scritta dal lettore e stato del modulo «Modifica posizione».
  const [posizione, setPosizione] = useState<Posizione | null>(null)
  const [apri, setApri] = useState(false)
  const [giro, setGiro] = useState<number | null>(null)
  useEffect(() => {
    let n = 0
    try { const v = Number(localStorage.getItem(LS_GIRO)); n = Number.isFinite(v) && v >= 0 ? (v + 1) % 1000 : 0; localStorage.setItem(LS_GIRO, String(n)) }
    catch { n = Math.floor(Math.random() * GIRI) }
    setGiro(n)
  }, [])

  // Il profilo dell'utente loggato (CAP/cantone) vale piu' del geo IP, ma meno di
  // ?zona= e della scelta manuale di sessione: si controlla dopo il caricamento.
  // Solo se il visitatore e' in Svizzera: chi abita a Zurigo ma si collega dall'Italia
  // vede le notizie sull'Italia (o niente), mai la sua zona svizzera.
  useEffect(() => {
    let annulla = false
    ;(async () => {
      try {
        // Posizione scelta dal lettore: vale piu' di IP e profilo (la zona l'ha gia' messa lo script nel <head>).
        const scelta = leggiPosizione()
        if (scelta) { setPosizione(scelta); return }
        const g = await fetch(`${ADMIN}/api/pubblico/geo`).then(r => (r.ok ? r.json() : null)).catch(() => null)
        if (annulla) return
        // SIM svizzera in roaming in Italia: IP svizzero ma fuso orario italiano (lib/zona-head.ts).
        // La citta dell'IP e' quella dell'uscita dell'operatore (es. Losanna): non la si mostra.
        let roaming = false
        try { roaming = g?.country === 'CH' && FUSI_ITALIA.test(Intl.DateTimeFormat().resolvedOptions().timeZone || '') } catch {}
        const nome = roaming ? ITALIA[lang] : g ? [g.city, g.country && g.country !== 'CH' ? g.country : ''].filter(Boolean).join(', ') : ''
        if (nome) setLuogo(nome)
        if (roaming || (g?.country && g.country !== 'CH')) return
        { const q = new URLSearchParams(window.location.search).get('zona'); if (isZona(q) || q === 'italia') return }
        try { localStorage.removeItem('zona-scelta') } catch {}
        try { if (isZona(sessionStorage.getItem(SS_KEY))) return } catch {}
        const m = leggiMembro()
        if (!m?.token) return
        const r = await fetch(`${ADMIN}/api/pubblico/preferenze`, { headers: { Authorization: `Bearer ${m.token}` } })
        if (!r.ok || annulla) return
        const p = await r.json()
        const z = zonaDaProfilo({ cap: p?.cap, cantone: p?.cantone })
        if (!z || annulla) return
        mostra(z)
        try { localStorage.setItem(LS_AUTO, JSON.stringify({ z, t: Date.now() })) } catch {}
      } catch {}
    })()
    return () => { annulla = true }
  }, [lang])

  // Pannello del selettore: si chiude con un clic fuori o con Esc.
  useEffect(() => {
    if (!apri) return
    const fuori = (e: PointerEvent) => { if (!(e.target as Element | null)?.closest?.('[data-selettore-zona]')) setApri(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setApri(false) }
    document.addEventListener('pointerdown', fuori)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', fuori); document.removeEventListener('keydown', esc) }
  }, [apri])

  function scegli(z: Zona) {
    mostra(z)
    // la localita' scritta prima non vale piu': resta solo la regione
    try { sessionStorage.setItem(SS_KEY, z); localStorage.removeItem(LS_POS) } catch {}
    setPosizione(null); setNeutro(true)
  }

  // Posizione scelta nel pannello (CAP, comune suggerito, scelta rapida o «Vicino a me»)
  function applica(p: Posizione) {
    try { localStorage.setItem(LS_POS, JSON.stringify(p)); sessionStorage.removeItem(SS_KEY) } catch {}
    setPosizione(p); setNeutro(false); setApri(false)
    mostra(p.z)
    // Paese per i banner (lib/banner-luogo.ts): vale dal prossimo caricamento dei banner
    if (p.z === 'italia') document.documentElement.setAttribute('data-paese', 'it')
    else document.documentElement.removeAttribute('data-paese')
    // Pagina ricaricata dall'inizio (Cirano, 24.10.2026): banner, notizie e zona ripartono dalla
    // nuova posizione e si vede la testata, non il punto della pagina in cui si era.
    try { history.scrollRestoration = 'manual' } catch {}
    window.scrollTo(0, 0)
    window.location.reload()
  }

  // Torna alla posizione automatica (IP, fuso orario, profilo): si ricarica la pagina
  // cosi lo script nel <head> la ricalcola da capo.
  function automatica() {
    try { localStorage.removeItem(LS_POS); localStorage.removeItem(LS_AUTO); sessionStorage.removeItem(SS_KEY) } catch {}
    window.location.reload()
  }

  return (
    <>
      {[...ZONE, 'italia' as const].map(zona => {
        // Mai le notizie della prima pagina: le toglie gia' HomeLocale (inPrimaPagina). Il resto della home
        // (video, rubriche in fondo) puo' ripetere le notizie della fascia (Cirano, 06.11.2026).
        const lista = perZona[zona] || []
        const fisse = lista.filter(c => c.evidenza === 'fissa').slice(0, quante)
        const inRotazione = lista.filter(c => c.evidenza === 'rotazione')
        // Scelte in rotazione e notizie suggerite per la zona ALTERNATE (Cirano, 09.11.2026): prima stavano
        // tutte in testa, cosi' un giro mostrava solo le scelte e un altro solo le automatiche. Ora ogni
        // giro e' un mix: scelta, suggerita, scelta, suggerita... finche' le scelte non finiscono.
        // Notizie della zona sempre davanti (Cirano, 11.11.2026): se bastano a riempire la fascia girano solo
        // loro; se sono poche restano TUTTE ferme in testa e le generali riempiono solo i posti vuoti.
        const auto = lista.filter(c => !c.evidenza)
        const locali = perVicinanza(auto.filter(c => c.locale), posizione)
        const generali = perVicinanza(auto.filter(c => !c.locale), posizione)
        const posti = quante - fisse.length
        const resto = alterna(inRotazione, locali.length >= posti ? locali : [...locali, ...generali])
        const cards = locali.length + inRotazione.length >= posti || !generali.length
          ? [...fisse, ...ruota(resto, posti, inRotazione.length * 2, giro)]
          : [...fisse, ...resto.slice(0, posti)]
        if (!cards.length) return null
        return (
          <section key={zona} data-z={zona} className="zona-band container-tt mb-2 sm:mb-3.5">
            {/* Stessa testata delle rubriche (22.10.2026): filetto rosso sopra il titolo grande,
                una sola riga nera sotto, niente riga sopra (app/rubrica/[slug]/page.tsx). */}
            {/* Da tablet in su (versione D, Cirano 31.10.2026): niente riga nera sotto il titolo,
                spazi stretti e card quadrate (simulazione https://claude.ai/artifact/L8JrraQR7k4KZEMbp1RVto). */}
            {/* Telefono (variante C, Cirano 28.10.2026): titolo più piccolo e riquadro della zona sulla
                stessa riga, a destra; la regione diventa l'occhiello rosso sopra il titolo. */}
            {/* telefono: niente linea nera e niente bianco sotto, le card partono 12 px sotto il titolo
                (Cirano, 06.11.2026, simulazione https://claude.ai/artifact/GC5Sokn5ai473ton6AGxaK, versione 3) */}
            <div className="mt-0.5 mb-0 sm:mb-3 pb-3 sm:pb-0 flex items-end justify-between gap-x-2.5 sm:gap-x-5 gap-y-2.5 flex-nowrap sm:flex-wrap">
              <div className="min-w-0">
                {zona !== 'italia' && <p className="sm:hidden mb-1.5 font-cooper font-bold text-[10.5px] tracking-[.14em] uppercase text-primary truncate">{ZONA_LABEL[zona][lang]}</p>}
                <h2 className={`relative font-cooper font-bold text-ink text-[23px] sm:text-[30px] leading-none tracking-[-0.02em] whitespace-nowrap sm:whitespace-normal sm:pt-2.5 before:content-[''] before:absolute before:left-0 before:top-0 before:w-7 before:h-[3px] before:rounded-sm before:bg-primary ${zona === 'italia' ? 'pt-3' : 'max-sm:before:hidden'}`}>{zona === 'italia' ? DALL_ITALIA[lang] : DALLA_TUA_REGIONE[lang]}</h2>
              </div>
              {/* Selettore a pillola (22.10.2026): zona e localita' in un solo bottone; al clic un
                  pannello con le tre zone, il CAP e la posizione automatica. */}
              <div className="relative shrink-0" data-selettore-zona>
                {(() => {
                  const [cap, comune] = capComune(!neutro ? (posizione ? posizione.label : luogo) : '')
                  return (
                    <button type="button" onClick={() => setApri(v => !v)} aria-expanded={apri} aria-haspopup="dialog"
                      aria-label={`${LA_TUA_ZONA[lang]}: ${[cap, comune].filter(Boolean).join(' ') || SCEGLI_CAP[lang]}`}
                      className={`sm:hidden flex h-11 max-w-[156px] items-center gap-2 rounded-xl border-[1.5px] border-ink bg-card px-2.5 text-left text-ink ${apri ? 'shadow-[0_2px_10px_rgba(0,0,0,.12)]' : ''}`}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden className="flex-none text-primary"><path d="M12 21s-6-5.3-6-10a6 6 0 0 1 12 0c0 4.7-6 10-6 10z" /><circle cx="12" cy="11" r="2.2" /></svg>
                      <span className="grid min-w-0 leading-[1.1]">
                        <span className="font-sans text-[11px] text-corpo">{cap || LA_TUA_ZONA[lang]}</span>
                        <span className="font-cooper font-bold text-[14px] truncate">{comune || SCEGLI_CAP[lang]}</span>
                      </span>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden className={`flex-none transition-transform ${apri ? 'rotate-180' : ''}`}><path d="m6 9 6 6 6-6" /></svg>
                    </button>
                  )
                })()}
                <button type="button" onClick={() => setApri(v => !v)} aria-expanded={apri} aria-haspopup="dialog"
                  title={posizione ? SCELTA_DA_TE[lang] : luogo === ITALIA[lang] ? DAL_FUSO[lang] : luogo ? DAL_TUO_IP[lang] : MODIFICA[lang]}
                  className={`group hidden sm:inline-flex items-center gap-2.5 rounded-full border bg-card py-1 pl-1 pr-3.5 text-left text-ink transition hover:border-ink hover:shadow-[0_2px_10px_rgba(0,0,0,.08)] ${apri ? 'border-ink shadow-[0_2px_10px_rgba(0,0,0,.08)]' : 'border-line'}`}>
                  <span className="grid h-[30px] w-[30px] shrink-0 place-items-center rounded-full bg-primary/10 text-primary" aria-hidden>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M12 21s-6-5.3-6-10a6 6 0 0 1 12 0c0 4.7-6 10-6 10z" /><circle cx="12" cy="11" r="2.2" /></svg>
                  </span>
                  <span className="grid leading-[1.15]">
                    <span className="font-cooper font-bold text-[10px] tracking-[.14em] uppercase text-corpo">{LA_TUA_ZONA[lang]}</span>
                    <span className="font-cooper font-bold text-[14px]">
                      {zona === 'italia' ? ITALIA[lang] : ZONA_LABEL[zona][lang]}
                      {!neutro && (posizione || luogo) && <span className="font-medium text-corpo"> · {posizione ? posizione.label : luogo}</span>}
                    </span>
                  </span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden className={`text-corpo transition-transform ${apri ? 'rotate-180' : ''}`}><path d="m6 9 6 6 6-6" /></svg>
                </button>
                {/* Pannello a due schede, «Il mio CAP» per prima (Cirano, 27.10.2026): components/PannelloZona.tsx */}
                {apri && (
                  <PannelloZona lang={lang} zona={zona}
                    origine={posizione ? { tipo: 'scelta', luogo: posizione.label } : neutro ? { tipo: 'regione' } : luogo && luogo !== ITALIA[lang] ? { tipo: 'ip', luogo } : { tipo: 'nessuna' }}
                    onZona={z => { scegli(z); setApri(false) }} onPosizione={applica}
                    onCerca={testo => cercaPosizione(testo, lang)} onAutomatica={automatica} onChiudi={() => setApri(false)} />
                )}
              </div>
            </div>
            {/* Card «vetro» (scelta di Cirano, 19.10.2026): foto 4:5 a tutta card, titolo in un pannello
                scuro trasparente e sfocato che galleggia in basso. Tutta la card e' il link. */}
            {/* Su telefono si fermano a due: la fascia occupava quattro schermate intere
                prima di arrivare al resto della home. Le altre restano nell'HTML e
                riappaiono da tablet in su, dove stanno in riga. */}
            {/* Telefono: carosello da scorrere col dito (CaroselloMobile, simulazione C del 03.11.2026). */}
            <CaroselloMobile cards={cards} />
            <div className={`hidden sm:grid sm:grid-cols-2 ${colonneGriglia(quante)} gap-x-[22px] gap-y-6`}>
              {cards.map((a, i) => (
                <Link key={a.id} href={`/news/${a.slug}`} style={{ '--ar': a.arM || '1.2308' } as CSSProperties} className={`group relative ${i >= 2 ? 'hidden sm:block' : 'block'} [aspect-ratio:var(--ar)] sm:aspect-square overflow-hidden rounded-2xl bg-night focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary`}>
                  {a.thumb && a.alza ? (
                    // Foto alzata dal gestionale (foto_meta.card.alza): sotto la foto, il suo bordo inferiore
                    // specchiato e sfocato riempie lo spazio, coperto dal pannello del titolo (Cirano, 23.10.2026)
                    <div className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-105">
                      <div className="absolute inset-0" style={{ transform: `translateY(-${a.alza}%)` }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img {...imgProps(a.thumb, sizesCover(a.fr, 1, [['(min-width: 1320px)', Math.round((1260 - 22 * (quante - 1)) / quante), 'px'], ['(min-width: 1024px)', Math.round(100 / quante), 'vw'], ['(min-width: 640px)', 50, 'vw'], [null, 100, 'vw']]), [320, 480, 640, 800, 960, 1200, 1600])} alt="" loading={i === 0 ? 'eager' : 'lazy'} decoding="async"
                          className="absolute inset-0 w-full h-full object-cover [object-position:var(--pm)] sm:[object-position:var(--pd)] [transform-origin:var(--pm)] sm:[transform-origin:var(--pd)]"
                          style={{ '--pm': a.posM || a.pos || '50% 50%', '--pd': a.pos || '50% 50%', ...zoomRegione(a) } as CSSProperties} />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img {...imgProps(a.thumb, '400px', [320, 480])} alt="" aria-hidden="true" loading="lazy" decoding="async"
                          className="absolute left-0 w-full h-full object-cover [object-position:var(--pm)] sm:[object-position:var(--pd)]"
                          style={{ top: '100%', transform: 'scaleY(-1)', filter: 'blur(6px)', '--pm': a.posM || a.pos || '50% 50%', '--pd': a.pos || '50% 50%' } as CSSProperties} />
                      </div>
                    </div>
                  ) : a.thumb && (
                    // La posizione del ritaglio cambia con la proporzione: `--pm` e' quella
                    // calcolata sul 16:13 del telefono, `--pd` quella del 4:5. Senza le due
                    // varianti la cornice piu' bassa taglierebbe i volti.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img {...imgProps(a.thumb, sizesCover(a.fr, 1, [['(min-width: 1320px)', Math.round((1260 - 22 * (quante - 1)) / quante), 'px'], ['(min-width: 1024px)', Math.round(100 / quante), 'vw'], ['(min-width: 640px)', 50, 'vw'], [null, 100, 'vw']]), [320, 480, 640, 800, 960, 1200, 1600])} alt="" loading={i === 0 ? 'eager' : 'lazy'} fetchPriority={i === 0 ? 'high' : 'auto'} decoding="async"
                      className="absolute inset-0 w-full h-full object-cover [object-position:var(--pm)] sm:[object-position:var(--pd)] [transform-origin:var(--pm)] sm:[transform-origin:var(--pd)] transition-transform duration-500 ease-out group-hover:scale-105"
                      style={{ '--pm': a.posM || a.pos || '50% 50%', '--pd': a.pos || '50% 50%', ...zoomRegione(a) } as CSSProperties} />
                  )}
                  <div className="absolute left-2.5 right-2.5 bottom-2.5 rounded-xl border border-white/10 bg-[rgba(15,15,15,.58)] px-3.5 py-3 text-white backdrop-blur-md">
                    {a.category_name && (
                      <span className="block font-sans font-bold text-[11px] leading-none tracking-[.1em] uppercase text-[#ff9aa8]">{a.category_name.replace(/\s*\([^)]*\)\s*$/, '')}</span>
                    )}
                    <h3 className="font-cooper font-bold text-[16px] leading-[1.25] mt-1.5 line-clamp-3 sm:line-clamp-4">{a.title}</h3>
                    <span className="sr-only">{LEGGI[lang]}</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )
      })}
    </>
  )
}
