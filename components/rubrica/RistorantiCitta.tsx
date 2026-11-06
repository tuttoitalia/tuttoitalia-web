'use client'

import { type FormEvent, useEffect, useRef, useState } from 'react'
import { CITTA, DISPONIBILI, ELENCHI, TITOLO_CITTA, type Citta, type Locale } from '@/lib/guida-citta'
import type { Lang } from '@/lib/i18n'
import { type Coord, distanzaKm } from '@/lib/luoghi-coord'
export { CITTA, DISPONIBILI, ELENCHI, TITOLO_CITTA }
export type { Citta, Elenco, Locale } from '@/lib/guida-citta'
import { type FontePos, type PosLettore, usePosizioneLettore } from './posizione-lettore'

// Guida della rubrica Gastronomia (/rubrica/<slug>/guida, 4 lingue): i ristoranti italiani e le
// pizzerie top piu' vicini al lettore, ordinati per distanza con i km (versione A, Cirano 26.10.2026).
// Nella rubrica c'e' il riquadro a destra con 3 + 3 locali (RistorantiVicini.tsx), che porta qui.
// L'elenco e' curato dalla redazione in content/ristoranti-citta.json, solo locali segnalati da guide
// riconoscibili (Gambero Rosso, 50 Top Pizza, Michelin, Gault&Millau), con la fonte accanto a ogni
// nome e le coordinate. La posizione del lettore: posizione-lettore.ts (dispositivo, profilo, zona
// della home, connessione, Zurigo), sempre mostrata con «Cambia». L'HTML statico parte da Zurigo.


type Testi = {
  titolo: string; ristoranti: string; pizzerie: string; vicina: string; fonte: string; sito: string; mappa: string; nota: string
  occhiello: string; intro: string; tutti: string; locali: (n: number, a: string) => string; senzaFoto: string; scegli: string; tipo: string
  vicini: (n: number) => string; vicine: (n: number) => string; altri: string; lontano: (d: string, l: string) => string
}
const T: Record<Lang, Testi> = {
  it: { titolo: 'Mangiare italiano vicino a te', ristoranti: 'Ristoranti italiani', pizzerie: 'Pizzerie', vicina: 'La città più vicina a te', fonte: 'Fonte', sito: 'Sito del locale', mappa: 'Mappa', nota: 'Selezione della redazione di tuttoItalia.ch tra i locali segnalati da Gambero Rosso Top Italian Restaurants, 50 Top Pizza, Guida Michelin e Gault&Millau. Dove manca una guida principale lo indichiamo come fonte secondaria.',
    occhiello: 'La guida di tuttoItalia · ottobre 2026', intro: 'La selezione della redazione tra i locali premiati da Gambero Rosso, 50 Top Pizza, Michelin e Gault&Millau. Ogni nome ha la sua fonte accanto.', tutti: 'Tutti', locali: (n, a) => `${n} locali ${a}`, senzaFoto: 'Foto richiesta al locale', scegli: 'Scegli la città', tipo: 'Tipo di locale',
    vicini: n => `I ${n} più vicini a te`, vicine: n => `Le ${n} più vicine a te`, altri: 'Mostra altri locali', lontano: (d, l) => `Il locale della guida più vicino a ${l} è a ${d}. Ti mostriamo comunque i più vicini.` },
  de: { titolo: 'Italienisch essen in deiner Nähe', ristoranti: 'Italienische Restaurants', pizzerie: 'Pizzerien', vicina: 'Die Stadt in deiner Nähe', fonte: 'Quelle', sito: 'Website des Lokals', mappa: 'Karte', nota: 'Auswahl der Redaktion von tuttoItalia.ch aus den Lokalen, die Gambero Rosso Top Italian Restaurants, 50 Top Pizza, der Guide Michelin und Gault&Millau empfehlen. Fehlt ein grosser Führer, nennen wir die Quelle als sekundär.',
    occhiello: 'Der Führer von tuttoItalia · Oktober 2026', intro: 'Die Auswahl der Redaktion aus den Lokalen, die von Gambero Rosso, 50 Top Pizza, Michelin und Gault&Millau ausgezeichnet wurden. Neben jedem Namen steht die Quelle.', tutti: 'Alle', locali: (n, a) => `${n} Lokale ${a}`, senzaFoto: 'Foto beim Lokal angefragt', scegli: 'Stadt wählen', tipo: 'Art des Lokals',
    vicini: n => `Die ${n} nächsten bei dir`, vicine: n => `Die ${n} nächsten bei dir`, altri: 'Weitere Lokale zeigen', lontano: (d, l) => `Das nächste Lokal des Führers ist ${d} von ${l} entfernt. Wir zeigen dir trotzdem die nächsten.` },
  fr: { titolo: 'Manger italien près de chez toi', ristoranti: 'Restaurants italiens', pizzerie: 'Pizzerias', vicina: 'La ville la plus proche de toi', fonte: 'Source', sito: "Site de l'établissement", mappa: 'Carte', nota: 'Sélection de la rédaction de tuttoItalia.ch parmi les adresses recommandées par Gambero Rosso Top Italian Restaurants, 50 Top Pizza, le Guide Michelin et Gault&Millau. Sans grand guide, la source est indiquée comme secondaire.',
    occhiello: 'Le guide de tuttoItalia · octobre 2026', intro: 'La sélection de la rédaction parmi les adresses distinguées par Gambero Rosso, 50 Top Pizza, Michelin et Gault&Millau. Chaque nom porte sa source.', tutti: 'Tous', locali: (n, a) => `${n} adresses ${a}`, senzaFoto: "Photo demandée à l'établissement", scegli: 'Choisis la ville', tipo: "Type d'établissement",
    vicini: n => `Les ${n} plus proches de toi`, vicine: n => `Les ${n} plus proches de toi`, altri: "Afficher plus d'adresses", lontano: (d, l) => `L'adresse du guide la plus proche de ${l} est à ${d}. Voici quand même les plus proches.` },
  en: { titolo: 'Eating Italian near you', ristoranti: 'Italian restaurants', pizzerie: 'Pizzerias', vicina: 'The city nearest to you', fonte: 'Source', sito: 'Website', mappa: 'Map', nota: 'Selected by the tuttoItalia.ch editors from the places recommended by Gambero Rosso Top Italian Restaurants, 50 Top Pizza, the Michelin Guide and Gault&Millau. Where no major guide applies, the source is marked as secondary.',
    occhiello: 'The tuttoItalia guide · October 2026', intro: 'Our editors’ selection of places recognised by Gambero Rosso, 50 Top Pizza, Michelin and Gault&Millau. Each name shows its source.', tutti: 'All', locali: (n, a) => `${n} places ${a}`, senzaFoto: 'Photo requested from the venue', scegli: 'Choose the city', tipo: 'Type of venue',
    vicini: n => `The ${n} nearest to you`, vicine: n => `The ${n} nearest to you`, altri: 'Show more places', lontano: (d, l) => `The nearest place in the guide is ${d} from ${l}. Here are the nearest ones anyway.` },
}


// Ogni locale con coordinate e la sua area: guida e riquadro li ordinano per distanza dal lettore.
export type LocaleVicino = Locale & { area: Citta; tipo: 'ristoranti' | 'pizzerie'; km?: number }
export const TUTTI: LocaleVicino[] = DISPONIBILI.flatMap(c => (['ristoranti', 'pizzerie'] as const).flatMap(tipo =>
  (ELENCHI[c.k]?.[tipo] || []).map(l => ({ ...l, area: c.k, tipo }))))
export const piuVicini = (p: Coord, tipo?: LocaleVicino['tipo']): LocaleVicino[] =>
  TUTTI.filter(l => (!tipo || l.tipo === tipo) && Number.isFinite(l.lat) && Number.isFinite(l.lon))
    .map(l => ({ ...l, km: distanzaKm(p, [l.lat!, l.lon!]) })).sort((a, b) => a.km! - b.km!)

// Distanza per il lettore: «3 km», sotto 1 km «800 m» (in linea d'aria).
export const distanza = (km: number) => (km < 1 ? `${Math.max(100, Math.round(km * 10) * 100)} m` : `${Math.round(km)} km`)
export const LONTANO_KM = 40

// Carosello della scheda quando il locale ci ha mandato piu' foto (campo fotoAltre): si scorre col
// dito o con le frecce, i pallini dicono a che foto si e'. Solo CSS scroll-snap, niente librerie.
const ETICHETTE_CAROSELLO: Record<Lang, { prec: string; succ: string; foto: (n: number, tot: number) => string }> = {
  it: { prec: 'Foto precedente', succ: 'Foto successiva', foto: (n, tot) => `Foto ${n} di ${tot}` },
  de: { prec: 'Vorheriges Foto', succ: 'Nächstes Foto', foto: (n, tot) => `Foto ${n} von ${tot}` },
  fr: { prec: 'Photo précédente', succ: 'Photo suivante', foto: (n, tot) => `Photo ${n} sur ${tot}` },
  en: { prec: 'Previous photo', succ: 'Next photo', foto: (n, tot) => `Photo ${n} of ${tot}` },
}
function Carosello({ foto, nome, lang }: { foto: string[]; nome: string; lang: Lang }) {
  const t = ETICHETTE_CAROSELLO[lang]
  const nastro = useRef<HTMLDivElement>(null)
  const [qui, setQui] = useState(0)
  const vai = (n: number) => {
    const el = nastro.current
    if (!el) return
    const dove = (n + foto.length) % foto.length
    el.scrollTo({ left: dove * el.clientWidth, behavior: 'smooth' })
  }
  const freccia = 'absolute top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ink shadow-[0_2px_8px_rgba(0,0,0,0.25)] hover:bg-white'
  return (
    <>
      <div ref={nastro} onScroll={e => setQui(Math.round(e.currentTarget.scrollLeft / Math.max(1, e.currentTarget.clientWidth)))}
        className="flex h-full w-full snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {foto.map((src, n) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={src} src={src} alt={`${nome}, ${t.foto(n + 1, foto.length)}`} loading="lazy" className="block h-full w-full shrink-0 snap-center object-cover" />
        ))}
      </div>
      <button type="button" aria-label={t.prec} onClick={() => vai(qui - 1)} className={`${freccia} left-2.5`}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
      </button>
      <button type="button" aria-label={t.succ} onClick={() => vai(qui + 1)} className={`${freccia} right-2.5`}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
      </button>
      <div className="absolute bottom-2.5 left-1/2 flex -translate-x-1/2 gap-1.5">
        {foto.map((_, n) => (
          <button key={n} type="button" aria-label={t.foto(n + 1, foto.length)} aria-current={n === qui} onClick={() => vai(n)}
            className={`h-2 rounded-full shadow-[0_1px_3px_rgba(0,0,0,0.4)] transition-all ${n === qui ? 'w-5 bg-white' : 'w-2 bg-white/60'}`} />
        ))}
      </div>
    </>
  )
}

// Testo alternativo delle foto, anche per Google Immagini: «DA NOI, pizzeria italiana a Zürich, Hönggerstrasse 43»
const TIPO_ALT: Record<Lang, Record<LocaleVicino['tipo'], string>> = {
  it: { ristoranti: 'ristorante italiano', pizzerie: 'pizzeria italiana' },
  de: { ristoranti: 'italienisches Restaurant', pizzerie: 'italienische Pizzeria' },
  fr: { ristoranti: 'restaurant italien', pizzerie: 'pizzeria italienne' },
  en: { ristoranti: 'Italian restaurant', pizzerie: 'Italian pizzeria' },
}
const IN: Record<Lang, string> = { it: 'a', de: 'in', fr: 'à', en: 'in' }
export const altFoto = (l: LocaleVicino, lang: Lang) => `${l.nome}, ${TIPO_ALT[lang][l.tipo]} ${IN[lang]} ${l.localita}, ${l.indirizzo}`
// Nota del locale nella lingua della pagina: l'italiano e' in nota, le traduzioni in note.de/fr/en
export const notaLocale = (l: Locale, lang: Lang) => (lang === 'it' ? l.nota : l.note?.[lang]) || ''

// Scheda di un locale: foto in alto (o il riquadro «foto richiesta» finche' il locale non ce la
// manda), numero in classifica, nome, indirizzo, fonte (verde = guida principale, grigio =
// fonte secondaria), nota (solo in italiano) e i bottoni sito e mappa.
function SchedaLocale({ l, i, lang }: { l: LocaleVicino; i: number; lang: Lang }) {
  const t = T[lang]
  const indirizzo = `${l.indirizzo}, ${l.cap} ${l.localita}`
  const mappa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${l.nome}, ${indirizzo}`)}`
  const secondaria = /^Fonte secondaria/i.test(l.fonte)
  return (
    <article className="flex flex-col overflow-hidden rounded-[18px] border border-line bg-card">
      <div className="relative aspect-[3/2] bg-line">
        {l.foto && l.fotoAltre?.length ? (
          <Carosello foto={[l.foto, ...l.fotoAltre]} nome={altFoto(l, lang)} lang={lang} />
        ) : l.foto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={l.foto} alt={altFoto(l, lang)} loading={i < 3 ? 'eager' : 'lazy'} className="block h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center text-corpo">
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>
            <span className="font-sans text-[14px] font-semibold">{t.senzaFoto}</span>
          </div>
        )}
        {/* Credito chiesto dal locale quando ci ha mandato la foto (es. «Foto: DA NOI») */}
        {l.foto && l.fotoCredito && (
          <span className="absolute bottom-2 right-2 rounded bg-black/55 px-1.5 py-0.5 font-sans text-[11px] leading-4 text-white">{l.fotoCredito}</span>
        )}
        <span className="absolute left-3.5 top-3.5 flex h-11 min-w-11 items-center justify-center rounded-xl bg-white px-2.5 font-cooper text-[22px] font-bold text-primary shadow-[0_2px_8px_rgba(0,0,0,0.18)]">
          {String(i + 1).padStart(2, '0')}
        </span>
        {l.km != null && (
          <span className="absolute right-3.5 top-3.5 rounded-full bg-[#17140F] px-3 py-1.5 font-cooper text-[15px] font-bold leading-5 tabular-nums text-white shadow-[0_2px_8px_rgba(0,0,0,0.18)]">{distanza(l.km)}</span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3.5 px-6 pb-6 pt-5">
        <div>
          <h3 className="font-cooper text-[24px] font-semibold leading-[1.2] text-ink">{l.nome}</h3>
          <p className="mt-1 font-sans text-[14px] leading-5 text-corpo">{indirizzo}</p>
        </div>
        <p className={`self-start rounded-lg px-2.5 py-1.5 font-sans text-[12.5px] font-semibold leading-[1.4] ${secondaria ? 'bg-line text-corpo' : 'bg-[#E6F2EA] text-[#0B5A30]'}`}>
          {l.fonteUrl
            ? <a href={l.fonteUrl} target="_blank" rel="noopener noreferrer" className="hover:underline underline-offset-2">{l.fonte}</a>
            : l.fonte}
        </p>
        {notaLocale(l, lang) && <p className="flex-1 font-sans text-[15.5px] leading-[1.6] text-ink">{notaLocale(l, lang)}</p>}
        <div className="mt-auto flex flex-wrap gap-2.5 border-t border-line pt-3.5">
          {l.sito && (
            <a href={l.sito} target="_blank" rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center rounded-[10px] bg-ink px-3.5 font-sans text-[14px] font-semibold text-white hover:opacity-90">{t.sito}</a>
          )}
          <a href={mappa} target="_blank" rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center rounded-[10px] border border-line px-3.5 font-sans text-[14px] font-semibold text-ink hover:border-ink">{t.mappa}</a>
        </div>
      </div>
    </article>
  )
}

// Testi della posizione, comuni a guida e riquadro della rubrica
const DA: Record<Lang, Record<FontePos, string>> = {
  it: { scelta: 'Posizione scelta da te', gps: 'Dal tuo dispositivo', profilo: 'Dal tuo profilo', zona: 'Dalla zona scelta in home', ip: 'Dalla tua connessione', predefinita: 'Posizione predefinita' },
  de: { scelta: 'Von dir gewählter Standort', gps: 'Von deinem Gerät', profilo: 'Aus deinem Profil', zona: 'Aus der Region auf der Startseite', ip: 'Anhand deiner Verbindung', predefinita: 'Standardposition' },
  fr: { scelta: 'Position choisie par toi', gps: 'Selon ton appareil', profilo: 'Selon ton profil', zona: "Selon la région choisie sur l'accueil", ip: 'Selon ta connexion', predefinita: 'Position par défaut' },
  en: { scelta: 'Location chosen by you', gps: 'From your device', profilo: 'From your profile', zona: 'From the area chosen on the home page', ip: 'From your connection', predefinita: 'Default location' },
}
const P: Record<Lang, { vicino: string; cerco: string; qui: string; cambia: string; chiudi: string; campo: string; cerca: string; usa: string; citta: string; auto: string; nonTrovato: string; noGps: string }> = {
  it: { vicino: 'Vicino a te', cerco: 'Cerco la tua posizione…', qui: 'la tua posizione', cambia: 'Cambia', chiudi: 'Chiudi', campo: 'CAP o località', cerca: 'Cerca', usa: 'Usa la mia posizione', citta: 'Oppure una città', auto: 'Torna alla posizione automatica', nonTrovato: 'Località non trovata in Svizzera o in Italia', noGps: 'Posizione non disponibile: controlla il permesso nel browser' },
  de: { vicino: 'In deiner Nähe', cerco: 'Standort wird gesucht…', qui: 'deinem Standort', cambia: 'Ändern', chiudi: 'Schliessen', campo: 'PLZ oder Ort', cerca: 'Suchen', usa: 'Meinen Standort verwenden', citta: 'Oder eine Stadt', auto: 'Zurück zum automatischen Standort', nonTrovato: 'Ort in der Schweiz oder in Italien nicht gefunden', noGps: 'Standort nicht verfügbar: prüfe die Berechtigung im Browser' },
  fr: { vicino: 'Près de toi', cerco: 'Recherche de ta position…', qui: 'ta position', cambia: 'Modifier', chiudi: 'Fermer', campo: 'NPA ou localité', cerca: 'Chercher', usa: 'Utiliser ma position', citta: 'Ou une ville', auto: 'Revenir à la position automatique', nonTrovato: 'Localité introuvable en Suisse ou en Italie', noGps: "Position indisponible : vérifie l'autorisation du navigateur" },
  en: { vicino: 'Near you', cerco: 'Finding your location…', qui: 'your location', cambia: 'Change', chiudi: 'Close', campo: 'Postcode or place', cerca: 'Search', usa: 'Use my location', citta: 'Or a city', auto: 'Back to automatic location', nonTrovato: 'Place not found in Switzerland or Italy', noGps: 'Location not available: check the browser permission' },
}

// Nome da mostrare: dal dispositivo puo' mancare finche' OpenStreetMap non risponde
export const nomePos = (p: PosLettore, lang: Lang) => p.nome || P[lang].qui

// Punto di partenza prima della posizione vera: la citta di ?citta= (vecchi link alla guida) o Zurigo
export function partenza(lang: Lang): PosLettore {
  let k: string | null = null
  try { k = new URLSearchParams(window.location.search).get('citta') } catch { /* ssr */ }
  const c = CITTA.find(x => x.k === k) || CITTA[0]
  return { c: c.c, nome: c.nome[lang], fonte: 'predefinita' }
}
export const zurigo = (lang: Lang): PosLettore => ({ c: CITTA[0].c, nome: CITTA[0].nome[lang], fonte: 'predefinita' })

type Posizione = ReturnType<typeof usePosizioneLettore>

// «Vicino a te: 5075 Bözen · Dal tuo profilo · Cambia», con il pannello per cambiarla:
// CAP o localita, posizione del dispositivo, una delle citta della guida, posizione automatica.
export function BarraPosizione({ lang, p, scuro }: { lang: Lang; p: Posizione; scuro?: boolean }) {
  const t = P[lang]
  const [apri, setApri] = useState(false)
  const [testo, setTesto] = useState('')
  const [errore, setErrore] = useState('')
  const [cerca, setCerca] = useState(false)
  const chiudi = () => { setApri(false); setTesto(''); setErrore('') }
  async function conferma(e: FormEvent) {
    e.preventDefault()
    if (!testo.trim() || cerca) return
    setCerca(true); setErrore('')
    const ok = await p.scegliTesto(testo).catch(() => false)
    setCerca(false)
    if (ok) chiudi(); else setErrore(t.nonTrovato)
  }
  async function dispositivo() {
    setCerca(true); setErrore('')
    const ok = await p.usaDispositivo().catch(() => false)
    setCerca(false)
    if (ok) chiudi(); else setErrore(t.noGps)
  }
  return (
    <div className="flex flex-col gap-2.5">
      <div className={scuro
        ? 'flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-white/25 bg-white/10 px-4 py-3'
        : 'flex flex-wrap items-center gap-x-2 gap-y-1'}>
        <span className="flex min-w-0 items-center gap-2">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className={`shrink-0 ${scuro ? 'text-[#E9C77B]' : 'text-primary'}`}>
            <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" />
          </svg>
          <span className={scuro ? 'font-sans text-[16px] text-white' : 'font-sans text-[14px] leading-5 text-ink'}>
            {p.pronta ? <>{t.vicino}: <b className="font-cooper font-bold">{nomePos(p.pos, lang)}</b></> : t.cerco}
          </span>
        </span>
        {p.pronta && <span className={scuro ? 'font-sans text-[14px] text-[#D5E3DA]' : 'font-sans text-[13px] leading-[18px] text-corpo'}>{DA[lang][p.pos.fonte]}</span>}
        <button type="button" aria-expanded={apri} onClick={() => (apri ? chiudi() : setApri(true))}
          className={scuro
            ? 'ml-auto min-h-10 rounded-full bg-white px-4 font-sans text-[14px] font-bold text-[#0C3B26] hover:opacity-90'
            : 'font-sans text-[13px] font-bold text-primary underline underline-offset-2'}>
          {apri ? t.chiudi : t.cambia}
        </button>
      </div>
      {apri && (
        <div className="flex flex-col gap-3 rounded-2xl border border-line bg-card p-4 text-ink">
          <form onSubmit={conferma} className="flex flex-wrap gap-2">
            <input value={testo} onChange={e => setTesto(e.target.value)} placeholder={t.campo} aria-label={t.campo} autoComplete="postal-code"
              className="min-h-11 min-w-0 flex-[1_1_140px] rounded-[10px] border-[1.5px] border-line bg-card px-3 font-sans text-[16px] text-ink" />
            <button type="submit" disabled={cerca} className="min-h-11 rounded-[10px] bg-[#0C3B26] px-4 font-sans text-[15px] font-bold text-white disabled:opacity-60">{t.cerca}</button>
          </form>
          {errore && <p role="alert" className="font-sans text-[14px] text-primary">{errore}</p>}
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={dispositivo} disabled={cerca}
              className="min-h-10 rounded-[10px] border-[1.5px] border-line px-3 font-sans text-[14px] font-semibold text-ink hover:border-ink disabled:opacity-60">{t.usa}</button>
            {p.manuale && (
              <button type="button" onClick={() => { p.automatica(); chiudi() }}
                className="min-h-10 rounded-[10px] border-[1.5px] border-line px-3 font-sans text-[14px] font-semibold text-ink hover:border-ink">{t.auto}</button>
            )}
          </div>
          <p className="font-sans text-[13px] text-corpo">{t.citta}</p>
          <div className="flex flex-wrap gap-2">
            {DISPONIBILI.map(c => (
              <button key={c.k} type="button" onClick={() => { p.scegli({ lat: c.c[0], lon: c.c[1], nome: c.nome[lang] }); chiudi() }}
                className="min-h-10 rounded-full border-[1.5px] border-line px-3.5 font-sans text-[14px] font-semibold text-ink hover:border-ink">{c.nome[lang]}</button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function ListaLocali({ titolo, sotto, locali, lang }: { titolo: string; sotto: string; locali: LocaleVicino[]; lang: Lang }) {
  if (!locali.length) return null
  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b-[1.5px] border-black pb-3">
        <h2 className="font-cooper text-[28px] font-semibold leading-tight text-ink sm:text-[32px]">{titolo}</h2>
        <span className="font-sans text-[14px] text-corpo">{sotto}</span>
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {locali.map((l, i) => <SchedaLocale key={`${l.nome}-${l.area}`} l={l} i={i} lang={lang} />)}
      </div>
    </section>
  )
}

const PASSO = 6
const GUIDE_CITTA: Record<Lang, string> = { it: 'La guida città per città', de: 'Der Führer Stadt für Stadt', fr: 'Le guide ville par ville', en: 'The guide city by city' }

// Barra unica della guida (versione D, Cirano 27.10.2026): titolo, menu delle citta, «Vicino a me» e
// filtro sulla stessa riga verde. Il CAP o la localita si scrivono scegliendo l'ultima voce del menu
// («Altro CAP o località…»): al posto del menu compare un campo nella barra, Invio cerca, Esc torna al
// menu. Sulle pagine di una citta (citta = 'basilea'...) cambiare citta porta alla pagina di quella
// citta; un CAP, la posizione del dispositivo o quella automatica portano alla guida generale.
const B: Record<Lang, { altro: string; vicinoMe: string; auto: string; quando: string; annulla: string }> = {
  it: { altro: 'Altro CAP o località…', vicinoMe: 'Vicino a me', auto: 'Posizione automatica', quando: 'Guida di ottobre 2026', annulla: 'Torna al menu delle città' },
  de: { altro: 'Andere PLZ oder Ort…', vicinoMe: 'In meiner Nähe', auto: 'Automatischer Standort', quando: 'Führer vom Oktober 2026', annulla: 'Zurück zur Städteliste' },
  fr: { altro: 'Autre NPA ou localité…', vicinoMe: 'Près de moi', auto: 'Position automatique', quando: "Guide d'octobre 2026", annulla: 'Revenir à la liste des villes' },
  en: { altro: 'Other postcode or place…', vicinoMe: 'Near me', auto: 'Automatic location', quando: 'Guide of October 2026', annulla: 'Back to the list of cities' },
}

function BarraGuida({ lang, p, titolo, citta, slug, tipo, setTipo }: {
  lang: Lang; p: Posizione; titolo: string; citta?: Citta; slug?: string
  tipo: 'tutti' | 'ristoranti' | 'pizzerie'; setTipo: (t: 'tutti' | 'ristoranti' | 'pizzerie') => void
}) {
  const t = T[lang], tp = P[lang], b = B[lang]
  // Sulla guida generale si parte dal campo CAP o localita (Cirano, 27.10.2026): la posizione
  // trovata (dispositivo, profilo, zona della home) resta il ripiego mostrato sotto. Il cursore va
  // nel campo solo con il mouse, per non aprire la tastiera del telefono. Anche con una zona o un
  // luogo gia' scelti la pagina si apre con il campo: i locali restano ordinati attorno a quel luogo.
  const [scrivi, setScrivi] = useState(!citta)
  const [daMenu, setDaMenu] = useState(false)
  const campo = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (!scrivi || daMenu) return
    try { if (window.matchMedia('(pointer: fine)').matches) campo.current?.focus({ preventScroll: true }) } catch { /* niente */ }
  }, [scrivi, daMenu])
  const [testo, setTesto] = useState('')
  const [errore, setErrore] = useState('')
  const [cerca, setCerca] = useState(false)
  const generale = slug ? `/rubrica/${slug}/guida` : null
  // Sulle pagine di una citta ogni scelta che non e' una citta porta alla guida generale
  const alla = (href: string | null) => { if (citta && href) window.location.href = href }
  const qui = DISPONIBILI.find(c => c.nome[lang] === p.pos.nome && (p.pos.fonte === 'scelta' || p.pos.fonte === 'predefinita'))
  const valore = qui ? qui.k : 'qui'
  const schede: [typeof tipo, string][] = [['tutti', t.tutti], ['ristoranti', t.ristoranti], ['pizzerie', t.pizzerie]]

  function scelta(v: string) {
    setErrore('')
    if (v === 'altro') { setDaMenu(true); setScrivi(true); return }
    if (v === 'auto') { p.automatica(); alla(generale); return }
    const c = DISPONIBILI.find(x => x.k === v)
    if (!c) return
    if (citta && slug) { window.location.href = `/rubrica/${slug}/guida/${c.k}`; return }
    p.scegli({ lat: c.c[0], lon: c.c[1], nome: c.nome[lang] })
  }
  async function conferma(e: FormEvent) {
    e.preventDefault()
    if (!testo.trim() || cerca) return
    setCerca(true); setErrore('')
    const ok = await p.scegliTesto(testo).catch(() => false)
    setCerca(false)
    if (ok) { setScrivi(false); setTesto(''); alla(generale) } else setErrore(tp.nonTrovato)
  }
  async function dispositivo() {
    setCerca(true); setErrore('')
    const ok = await p.usaDispositivo().catch(() => false)
    setCerca(false)
    if (ok) alla(generale); else setErrore(tp.noGps)
  }
  const pin = (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="shrink-0 text-[#E9C77B]">
      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" />
    </svg>
  )
  return (
    <header className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2.5 rounded-xl bg-[#0C3B26] py-2.5 pl-4 pr-2.5 text-white sm:pl-5">
        <h1 className="min-w-0 flex-[1_1_auto] font-cooper text-[24px] font-semibold leading-tight sm:text-[26px]">
          {titolo}
          <span className="ml-2 align-middle font-sans text-[13px] font-normal text-[#D5E3DA]">{b.quando}</span>
        </h1>
        {scrivi ? (
          <form onSubmit={conferma} className="flex min-w-0 flex-[1_1_260px] items-center gap-1.5 rounded-full border border-white/30 bg-white/10 py-1 pl-3 pr-1 sm:flex-none">
            {pin}
            <input ref={campo} autoFocus={daMenu} value={testo} onChange={e => setTesto(e.target.value)} placeholder={tp.campo} aria-label={tp.campo} autoComplete="postal-code"
              onKeyDown={e => { if (e.key === 'Escape') { setScrivi(false); setTesto(''); setErrore('') } }}
              className="min-h-9 min-w-0 flex-1 bg-transparent font-sans text-[16px] text-white placeholder:text-[#D5E3DA] focus:outline-none sm:w-[170px]" />
            <button type="submit" disabled={cerca} className="min-h-9 rounded-full bg-white px-3.5 font-sans text-[14px] font-bold text-[#0C3B26] disabled:opacity-60">{tp.cerca}</button>
            <button type="button" aria-label={b.annulla} onClick={() => { setScrivi(false); setTesto(''); setErrore('') }}
              className="flex h-9 w-9 items-center justify-center rounded-full text-white hover:bg-white/15">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </form>
        ) : (
          <label className="flex min-h-10 items-center gap-1.5 rounded-full border border-white/30 bg-white/10 pl-3 pr-1.5">
            {pin}
            <span className="sr-only">{t.scegli}</span>
            <select value={valore} onChange={e => scelta(e.target.value)}
              className="min-h-9 max-w-[60vw] cursor-pointer bg-transparent font-sans text-[15px] font-bold text-white focus:outline-none sm:max-w-[240px]">
              {valore === 'qui' && <option value="qui" className="text-ink">{p.pronta ? nomePos(p.pos, lang) : tp.cerco}</option>}
              {DISPONIBILI.map(c => <option key={c.k} value={c.k} className="text-ink">{c.nome[lang]}</option>)}
              <option value="altro" className="text-ink">{b.altro}</option>
              {p.manuale && <option value="auto" className="text-ink">{b.auto}</option>}
            </select>
          </label>
        )}
        <button type="button" onClick={dispositivo} disabled={cerca}
          className="inline-flex min-h-10 items-center gap-1.5 font-sans text-[14px] font-bold text-[#E9C77B] hover:underline disabled:opacity-60">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="3.5" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /><circle cx="12" cy="12" r="7.5" /></svg>
          {b.vicinoMe}
        </button>
        <div role="group" aria-label={t.tipo} className="flex gap-1 rounded-[10px] bg-white/10 p-1">
          {schede.map(([k, label]) => (
            <button key={k} type="button" aria-pressed={tipo === k} onClick={() => setTipo(k)}
              className={`min-h-9 rounded-[8px] px-3 font-sans text-[14px] ${tipo === k ? 'bg-white font-bold text-[#0C3B26]' : 'font-semibold text-[#D5E3DA] hover:text-white'}`}>
              {label}
            </button>
          ))}
        </div>
      </div>
      {errore && <p role="alert" className="font-sans text-[14px] font-semibold text-primary">{errore}</p>}
      <p className="font-sans text-[13.5px] leading-[1.5] text-corpo">
        {p.pronta && <>{tp.vicino}: <b className="text-ink">{nomePos(p.pos, lang)}</b> · {DA[lang][p.pos.fonte]} · </>}{t.intro}
      </p>
    </header>
  )
}

export default function RistorantiCitta({ lang, citta, slug, titolo }: { lang: Lang; citta?: Citta; slug?: string; titolo?: string }) {
  const fissa = CITTA.find(c => c.k === citta)
  const iniziale: PosLettore = fissa ? { c: fissa.c, nome: fissa.nome[lang], fonte: 'predefinita' } : zurigo(lang)
  // Il consenso alla posizione si chiede solo quando il lettore tocca «Vicino a me» (27.10.2026):
  // all'apertura si usa il dispositivo solo se il permesso c'era gia'.
  const p = usePosizioneLettore(lang, iniziale, false, partenza, !!fissa)
  const [tipo, setTipo] = useState<'tutti' | 'ristoranti' | 'pizzerie'>('tutti')
  const [quanti, setQuanti] = useState(PASSO)
  if (!DISPONIBILI.length) return null
  const t = T[lang]
  const r = piuVicini(p.pos.c, 'ristoranti'), pz = piuVicini(p.pos.c, 'pizzerie')
  const tot = tipo === 'ristoranti' ? r.length : tipo === 'pizzerie' ? pz.length : Math.max(r.length, pz.length)
  const vicino = Math.min(r[0]?.km ?? Infinity, pz[0]?.km ?? Infinity)

  return (
    <div className="container-tt flex flex-col gap-8 pb-12">
      <BarraGuida lang={lang} p={p} titolo={titolo || t.titolo} citta={citta} slug={slug} tipo={tipo} setTipo={setTipo} />

      {p.pronta && Number.isFinite(vicino) && vicino > LONTANO_KM && (
        <p className="rounded-xl bg-[#FFF4D6] dark:bg-[#e5c07b]/10 px-4 py-3 font-sans text-[15px] leading-[1.5] text-[#17140F] dark:text-ink">{t.lontano(distanza(vicino), nomePos(p.pos, lang))}</p>
      )}

      {tipo !== 'pizzerie' && <ListaLocali titolo={t.ristoranti} sotto={t.vicini(Math.min(quanti, r.length))} locali={r.slice(0, quanti)} lang={lang} />}
      {tipo !== 'ristoranti' && <ListaLocali titolo={t.pizzerie} sotto={t.vicine(Math.min(quanti, pz.length))} locali={pz.slice(0, quanti)} lang={lang} />}
      {quanti < tot && (
        <button type="button" onClick={() => setQuanti(q => q + PASSO)}
          className="min-h-11 self-start rounded-[10px] border-[1.5px] border-line px-5 font-sans text-[15px] font-semibold text-ink hover:border-ink">{t.altri}</button>
      )}

      {slug && (
        <nav aria-label={GUIDE_CITTA[lang]} className="flex flex-col gap-3 border-t border-line pt-5">
          <h2 className="font-cooper text-[20px] font-semibold text-ink">{GUIDE_CITTA[lang]}</h2>
          <ul className="flex flex-wrap gap-2">
            {DISPONIBILI.map(c => (
              <li key={c.k}>
                <a href={`/rubrica/${slug}/guida/${c.k}`} aria-current={c.k === citta ? 'page' : undefined}
                  className={`inline-flex min-h-10 items-center rounded-full border-[1.5px] px-3.5 font-sans text-[14px] font-semibold ${c.k === citta ? 'border-[#0C3B26] bg-[#0C3B26] text-white' : 'border-line text-ink hover:border-ink'}`}>
                  {TITOLO_CITTA[lang](c.a[lang])}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <p className="border-t border-line pt-5 font-sans text-[14px] leading-[1.6] text-corpo">{t.nota}</p>
    </div>
  )
}
