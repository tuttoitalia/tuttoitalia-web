'use client'

import { colonneGriglia } from '@/lib/griglia'
import { useEffect, useState, type CSSProperties, type FormEvent } from 'react'
import Link from '@/components/Link'
import { LEGGI, type Lang } from '@/lib/i18n'
import { type Zona, type ZonaFascia, ZONE, ZONA_LABEL, DALLA_TUA_REGIONE, DALL_ITALIA, LA_TUA_ZONA, CANTONE_ZONA, zonaDaCap, zonaDaProfilo, isZona } from '@/lib/regioni'
import { leggiMembro } from '@/lib/membro'
import { imgProps, sizesCover } from '@/lib/img'
import { SS_KEY, LS_AUTO, LS_POS, FUSI_ITALIA } from '@/lib/zona-head'
import { type Coord, distanzaKm } from '@/lib/luoghi-coord'

// Card leggera (niente body): solo cio' che serve alla fascia.
// geo = coordinate dei luoghi citati nel titolo (lib/luoghi-coord.ts), per l'ordine per vicinanza.
// pos = ritaglio per la card 4:5 (da tablet in su), posM = per la 16:13 del telefono.
export type CardRegione = { id: string; slug: string; title: string; thumb: string | null; category_name: string | null; pos?: string | null; posM?: string | null; arM?: string | null; alza?: number | null; geo?: Coord[]; fr?: number | null; data?: string | null; luogo?: string | null }

// Posizione scritta dal lettore (CAP o localita), salvata in localStorage (LS_POS).
type Posizione = { z: ZonaFascia; lat: number; lon: number; label: string }

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'

// Etichetta "rilevato dal tuo indirizzo IP" per l'indicatore di posizione.
const ITALIA: Record<Lang, string> = { it: 'Italia', de: 'Italien', fr: 'Italie', en: 'Italy' }
const DAL_FUSO: Record<Lang, string> = {
  it: "Dal fuso orario del dispositivo", de: 'Anhand der Zeitzone deines Geräts', fr: 'Selon le fuseau horaire de ton appareil', en: "From your device's time zone",
}
const MODIFICA: Record<Lang, string> = { it: 'Modifica posizione', de: 'Standort ändern', fr: 'Modifier la position', en: 'Change location' }
const CAP_LUOGO: Record<Lang, string> = { it: 'CAP o località', de: 'PLZ oder Ort', fr: 'NPA ou localité', en: 'Postcode or place' }
const SCEGLI_ZONA: Record<Lang, string> = { it: 'Scegli la zona', de: 'Region wählen', fr: 'Choisis la région', en: 'Choose the region' }
const OPPURE_LOCALITA: Record<Lang, string> = { it: 'Oppure la tua località', de: 'Oder dein Ort', fr: 'Ou ta localité', en: 'Or your town' }
const AUTOMATICA: Record<Lang, string> = { it: 'Posizione automatica', de: 'Automatischer Standort', fr: 'Position automatique', en: 'Automatic location' }
const NON_TROVATO: Record<Lang, string> = { it: 'Località non trovata in Svizzera o in Italia', de: 'Ort in der Schweiz oder in Italien nicht gefunden', fr: 'Localité introuvable en Suisse ou en Italie', en: 'Place not found in Switzerland or Italy' }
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
  else { q.set('q', t); q.set('countrycodes', 'ch,it') }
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
function perVicinanza(cards: CardRegione[], p: Posizione | null): CardRegione[] {
  if (!p) return cards
  const dist = (c: CardRegione) => c.geo?.length ? Math.min(...c.geo.map(g => distanzaKm([p.lat, p.lon], g))) : Infinity
  return cards.map((c, i) => ({ c, i, d: dist(c) })).sort((a, b) => a.d - b.d || a.i - b.i).map(x => x.c)
}

// Rotazione (Cirano, 21.10.2026): a ogni visita le notizie cambiano. Si pesca a caso dalle piu'
// recenti della zona: le ultime 7 sul telefono, le ultime 15 su schermo largo. L'HTML statico
// mostra le piu' recenti; il mescolamento avviene nel browser dopo il caricamento.
const POOL_TELEFONO = 7
const POOL_SCHERMO = 15
function ruota(cards: CardRegione[], quante: number, rot: { pool: number; seme: number } | null): CardRegione[] {
  if (!rot) return cards.slice(0, quante)
  const pool = cards.slice(0, Math.max(quante, rot.pool))
  let x = rot.seme
  const caso = () => { x = (x * 1664525 + 1013904223) % 4294967296; return x / 4294967296 }
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(caso() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]] }
  return pool.slice(0, quante)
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
  // Posizione scritta dal lettore e stato del modulo «Modifica posizione».
  const [posizione, setPosizione] = useState<Posizione | null>(null)
  const [apri, setApri] = useState(false)
  const [testo, setTesto] = useState('')
  const [errore, setErrore] = useState('')
  const [cerca, setCerca] = useState(false)
  const [rot, setRot] = useState<{ pool: number; seme: number } | null>(null)
  useEffect(() => {
    const telefono = window.matchMedia('(max-width: 639px)').matches
    setRot({ pool: telefono ? POOL_TELEFONO : POOL_SCHERMO, seme: Math.floor(Math.random() * 4294967296) })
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
    try { sessionStorage.setItem(SS_KEY, z) } catch {}
  }

  async function conferma(e: FormEvent) {
    e.preventDefault()
    if (!testo.trim() || cerca) return
    setCerca(true); setErrore('')
    try {
      const p = await cercaPosizione(testo, lang)
      if (!p) { setErrore(NON_TROVATO[lang]); return }
      try { localStorage.setItem(LS_POS, JSON.stringify(p)); sessionStorage.removeItem(SS_KEY) } catch {}
      setPosizione(p); setApri(false); setTesto('')
      mostra(p.z)
      // Paese per i banner (lib/banner-luogo.ts): vale dal prossimo caricamento dei banner
      if (p.z === 'italia') document.documentElement.setAttribute('data-paese', 'it')
      else document.documentElement.removeAttribute('data-paese')
      // Pagina ricaricata dall'inizio (Cirano, 24.10.2026): banner, notizie e zona ripartono dalla
      // nuova posizione e si vede la testata, non il punto della pagina in cui si era.
      try { history.scrollRestoration = 'manual' } catch {}
      window.scrollTo(0, 0)
      window.location.reload()
    } catch { setErrore(NON_TROVATO[lang]) } finally { setCerca(false) }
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
        const cards = ruota(perVicinanza(perZona[zona] || [], posizione), quante, rot)
        if (!cards.length) return null
        return (
          <section key={zona} data-z={zona} className="zona-band container-tt mb-6">
            {/* Stessa testata delle rubriche (22.10.2026): filetto rosso sopra il titolo grande,
                una sola riga nera sotto, niente riga sopra (app/rubrica/[slug]/page.tsx). */}
            <div className="mt-0.5 mb-6 pb-3 border-b-[1.5px] border-black flex items-end justify-between gap-x-5 gap-y-2.5 flex-wrap">
              <h2 className="relative pt-3 font-cooper font-bold text-ink text-[28px] sm:text-[34px] leading-none tracking-[-0.02em] before:content-[''] before:absolute before:left-0 before:top-0 before:w-7 before:h-[3px] before:rounded-sm before:bg-primary">{zona === 'italia' ? DALL_ITALIA[lang] : DALLA_TUA_REGIONE[lang]}</h2>
              {/* Selettore a pillola (22.10.2026): zona e localita' in un solo bottone; al clic un
                  pannello con le tre zone, il CAP e la posizione automatica. */}
              <div className="relative" data-selettore-zona>
                <button type="button" onClick={() => { setApri(v => !v); setErrore('') }} aria-expanded={apri} aria-haspopup="dialog"
                  title={posizione ? SCELTA_DA_TE[lang] : luogo === ITALIA[lang] ? DAL_FUSO[lang] : luogo ? DAL_TUO_IP[lang] : MODIFICA[lang]}
                  className={`group inline-flex items-center gap-2.5 rounded-full border bg-card py-1.5 pl-1.5 pr-3.5 text-left text-ink transition hover:border-ink hover:shadow-[0_2px_10px_rgba(0,0,0,.08)] ${apri ? 'border-ink shadow-[0_2px_10px_rgba(0,0,0,.08)]' : 'border-line'}`}>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary/10 text-primary" aria-hidden>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M12 21s-6-5.3-6-10a6 6 0 0 1 12 0c0 4.7-6 10-6 10z" /><circle cx="12" cy="11" r="2.2" /></svg>
                  </span>
                  <span className="grid leading-[1.15]">
                    <span className="font-cooper font-bold text-[10.5px] tracking-[.14em] uppercase text-corpo">{LA_TUA_ZONA[lang]}</span>
                    <span className="font-cooper font-bold text-[14.5px]">
                      {zona === 'italia' ? ITALIA[lang] : ZONA_LABEL[zona][lang]}
                      {(posizione || luogo) && <span className="font-medium text-corpo"> · {posizione ? posizione.label : luogo}</span>}
                    </span>
                  </span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden className={`text-corpo transition-transform ${apri ? 'rotate-180' : ''}`}><path d="m6 9 6 6 6-6" /></svg>
                </button>
                {apri && (
                  <div role="dialog" aria-label={MODIFICA[lang]}
                    className="absolute left-0 sm:left-auto sm:right-0 top-[calc(100%+10px)] z-30 w-[min(360px,calc(100vw-32px))] rounded-2xl border border-line bg-card p-4 shadow-[0_14px_40px_rgba(20,16,10,.16)]">
                    {zona !== 'italia' && (<>
                      <p className="mb-2.5 font-cooper font-bold text-[11px] tracking-[.14em] uppercase text-corpo">{SCEGLI_ZONA[lang]}</p>
                      <div className="grid gap-1.5">
                        {ZONE.map(z => {
                          const attiva = z === zona
                          return (
                            <button key={z} type="button" aria-pressed={attiva} onClick={() => { scegli(z); setApri(false) }}
                              className={`flex w-full items-center justify-between gap-2.5 rounded-[11px] border px-3 py-2.5 text-left font-cooper font-semibold text-[14.5px] text-ink transition-colors hover:bg-line/50 ${attiva ? 'border-ink bg-line/50' : 'border-line'}`}>
                              {ZONA_LABEL[z][lang]}
                              <span className={`grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border-[1.5px] ${attiva ? 'border-[#0a7343] bg-[#0a7343] text-white' : 'border-line'}`} aria-hidden>
                                {attiva && <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5"><path d="m5 12 5 5 9-10" /></svg>}
                              </span>
                            </button>
                          )
                        })}
                      </div>
                      <div className="my-3.5 h-px bg-line" />
                    </>)}
                    <p className="mb-2.5 font-cooper font-bold text-[11px] tracking-[.14em] uppercase text-corpo">{zona !== 'italia' ? OPPURE_LOCALITA[lang] : CAP_LUOGO[lang]}</p>
                    <form onSubmit={conferma} className="flex gap-1.5">
                      <input value={testo} onChange={e => setTesto(e.target.value)} placeholder={CAP_LUOGO[lang]} aria-label={CAP_LUOGO[lang]} autoFocus
                        className="min-w-0 flex-1 rounded-[10px] border border-line bg-transparent px-3 py-2 text-[16px] text-ink" />
                      <button type="submit" disabled={cerca || !testo.trim()}
                        className="rounded-[10px] bg-ink px-4 py-2 font-cooper font-bold text-[14px] text-[rgb(var(--bg))] disabled:opacity-50">OK</button>
                    </form>
                    {errore && <p className="mt-2 text-[12.5px] text-primary">{errore}</p>}
                    <button type="button" onClick={automatica}
                      className="mt-2.5 inline-flex items-center gap-1.5 text-[13px] text-corpo hover:text-primary">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /></svg>
                      {AUTOMATICA[lang]}
                    </button>
                  </div>
                )}
              </div>
            </div>
            {/* Card «vetro» (scelta di Cirano, 19.10.2026): foto 4:5 a tutta card, titolo in un pannello
                scuro trasparente e sfocato che galleggia in basso. Tutta la card e' il link. */}
            {/* Su telefono si fermano a due: la fascia occupava quattro schermate intere
                prima di arrivare al resto della home. Le altre restano nell'HTML e
                riappaiono da tablet in su, dove stanno in riga. */}
            {/* Telefono (Cirano, 25.10.2026, simulazione B): carosello da scorrere col dito, come le
                gallerie foto: foto 4:3 con la localita' sopra, rubrica in rosso, titolo e data sotto. */}
            <div className="sm:hidden -mx-4 flex gap-3.5 overflow-x-auto snap-x snap-mandatory scroll-pl-4 px-4 pb-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {cards.map((a, i) => (
                <Link key={a.id} href={`/news/${a.slug}`} className="group flex w-[78vw] max-w-[300px] flex-none snap-start flex-col">
                  <span className="relative block aspect-[4/3] overflow-hidden rounded-2xl bg-night">
                    {a.thumb && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img {...imgProps(a.thumb, '78vw', [320, 480, 640])} alt="" loading={i === 0 ? 'eager' : 'lazy'} decoding="async"
                        className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: a.pos || '50% 50%' }} />
                    )}
                    {a.luogo && <span className="absolute bottom-3 left-3 rounded-full bg-[rgba(17,17,17,.78)] px-2.5 py-1 font-sans text-[12.5px] font-medium text-white">{a.luogo}</span>}
                  </span>
                  {a.category_name && (
                    <span className="mt-3 font-sans text-[12px] font-bold uppercase tracking-[.12em] text-primary">{a.category_name.replace(/\s*\([^)]*\)\s*$/, '')}</span>
                  )}
                  <h3 className="mt-1 font-cooper text-[20px] font-bold leading-[1.22] text-ink line-clamp-3 group-hover:text-primary">{a.title}</h3>
                  {a.data && <span className="mt-2 font-sans text-[15px] text-corpo">{a.data}</span>}
                </Link>
              ))}
            </div>
            <div className={`hidden sm:grid sm:grid-cols-2 ${colonneGriglia(quante)} gap-x-[22px] gap-y-6`}>
              {cards.map((a, i) => (
                <Link key={a.id} href={`/news/${a.slug}`} style={{ '--ar': a.arM || '1.2308' } as CSSProperties} className={`group relative ${i >= 2 ? 'hidden sm:block' : 'block'} [aspect-ratio:var(--ar)] sm:aspect-[4/5] overflow-hidden rounded-2xl bg-night focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary`}>
                  {a.thumb && a.alza ? (
                    // Foto alzata dal gestionale (foto_meta.card.alza): sotto la foto, il suo bordo inferiore
                    // specchiato e sfocato riempie lo spazio, coperto dal pannello del titolo (Cirano, 23.10.2026)
                    <div className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-105">
                      <div className="absolute inset-0" style={{ transform: `translateY(-${a.alza}%)` }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img {...imgProps(a.thumb, sizesCover(a.fr, 0.8, [['(min-width: 1320px)', Math.round((1260 - 22 * (quante - 1)) / quante), 'px'], ['(min-width: 1024px)', Math.round(100 / quante), 'vw'], ['(min-width: 640px)', 50, 'vw'], [null, 100, 'vw']]), [320, 480, 640, 800, 960, 1200, 1600])} alt="" loading={i === 0 ? 'eager' : 'lazy'} decoding="async"
                          className="absolute inset-0 w-full h-full object-cover [object-position:var(--pm)] sm:[object-position:var(--pd)]"
                          style={{ '--pm': a.posM || a.pos || '50% 50%', '--pd': a.pos || '50% 50%' } as CSSProperties} />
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
                    <img {...imgProps(a.thumb, sizesCover(a.fr, 0.8, [['(min-width: 1320px)', Math.round((1260 - 22 * (quante - 1)) / quante), 'px'], ['(min-width: 1024px)', Math.round(100 / quante), 'vw'], ['(min-width: 640px)', 50, 'vw'], [null, 100, 'vw']]), [320, 480, 640, 800, 960, 1200, 1600])} alt="" loading={i === 0 ? 'eager' : 'lazy'} fetchPriority={i === 0 ? 'high' : 'auto'} decoding="async"
                      className="absolute inset-0 w-full h-full object-cover [object-position:var(--pm)] sm:[object-position:var(--pd)] transition-transform duration-500 ease-out group-hover:scale-105"
                      style={{ '--pm': a.posM || a.pos || '50% 50%', '--pd': a.pos || '50% 50%' } as CSSProperties} />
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
