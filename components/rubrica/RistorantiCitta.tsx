'use client'

import { type FormEvent, useEffect, useRef, useState } from 'react'
import { CITTA, DISPONIBILI, ELENCHI, NOME_GUIDA, TITOLO_CITTA, type Citta, type Locale } from '@/lib/guida-citta'
import type { Lang } from '@/lib/i18n'
import { type Coord, distanzaKm } from '@/lib/luoghi-coord'
export { CITTA, DISPONIBILI, ELENCHI, TITOLO_CITTA }
export type { Citta, Elenco, Locale } from '@/lib/guida-citta'
import { type FontePos, type PosLettore, usePosizioneLettore } from './posizione-lettore'
import { VotiLocale } from './VotiGuida'
import { chiaveGuida } from '@/lib/guida-voti'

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
export const T: Record<Lang, Testi> = {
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
// Locali con l'offerta «In evidenza» pagata (guida-adesioni, 10.12.2026): in cima quando sono entro EVIDENZA_KM dal lettore
export const EVIDENZA_KM = 25
const primo = (l: LocaleVicino) => (l.evidenza && l.km! <= EVIDENZA_KM ? 0 : 1)
export const piuVicini = (p: Coord, tipo?: LocaleVicino['tipo']): LocaleVicino[] =>
  TUTTI.filter(l => (!tipo || l.tipo === tipo) && Number.isFinite(l.lat) && Number.isFinite(l.lon))
    .map(l => ({ ...l, km: distanzaKm(p, [l.lat!, l.lon!]) })).sort((a, b) => primo(a) - primo(b) || a.km! - b.km!)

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

// Ancora della scheda di un locale: ci portano i nomi accanto alla cartina
export const idLocale = (l: LocaleVicino) =>
  `locale-${`${l.tipo} ${l.nome} ${l.localita}`.normalize('NFD').toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/ +/g, '-')}`

// Scheda di un locale come la carta di un ristorante (soluzione «Avorio», Cirano 25.11.2026): nome, distanza,
// indirizzo, fonte (oro = guida principale, grigio = fonte secondaria), nota, voti dei lettori, link al sito
// e alla mappa; a destra la foto ad arco, che si apre in grande (con tutte le foto mandate dal locale), o
// l'iniziale finche' la foto non c'e'.
function SchedaLocale({ l, i, lang }: { l: LocaleVicino; i: number; lang: Lang }) {
  const t = T[lang]
  const grande = useRef<HTMLDialogElement>(null)
  const [aperta, setAperta] = useState(false)
  const indirizzo = `${l.indirizzo}, ${l.cap} ${l.localita}`
  const mappa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${l.nome}, ${indirizzo}`)}`
  const secondaria = !!l.scheda || /fonte secondaria/i.test(l.fonte)
  const link = 'border-b-[1.5px] border-[#E9C77B] pb-px font-sans text-[13px] font-semibold text-ink hover:border-primary hover:text-primary dark:hover:border-[#F3DCA4] dark:hover:text-[#F3DCA4]'
  const arco = 'block h-[104px] w-[84px] overflow-hidden rounded-b rounded-t-[42px] bg-[#EFE6D8] dark:bg-[#2b2926]'
  return (
    <article id={idLocale(l)} className="flex min-w-0 scroll-mt-28 gap-[14px] border-b border-line py-[13px]">
      <div className="flex min-w-0 flex-1 flex-col">
        {l.evidenza && <span className="mb-1 self-start rounded-full bg-[#FDE2E4] px-2.5 py-0.5 font-sans text-[12px] font-bold text-[#B00020]">{SCHEDA[lang].evidenza}</span>}
        <h3 className="font-cooper text-[19px] font-semibold leading-[1.15] text-ink">{l.nome}{l.km != null && <span className="ml-2 whitespace-nowrap font-sans text-[13px] font-semibold tabular-nums text-primary dark:text-[#E9C77B]">{distanza(l.km)}</span>}</h3>
        <p className="mt-0.5 font-sans text-[13px] leading-[18px] text-corpo">{indirizzo}</p>
        <p className={`mt-[5px] font-sans text-[12.5px] font-medium leading-[1.35] ${secondaria ? 'text-corpo' : 'text-[#7A5A12] dark:text-[#E9C77B]'}`}>
          {l.scheda ? SCHEDA[lang].fonte : l.fonteUrl
            ? <a href={l.fonteUrl} target="_blank" rel="noopener noreferrer" className="hover:underline underline-offset-2">{l.fonte}</a>
            : l.fonte}
        </p>
        {notaLocale(l, lang) && <p className="mt-[5px] font-sans text-[14px] leading-[1.45] text-ink">{notaLocale(l, lang)}</p>}
        {l.orari && <p className="mt-[5px] whitespace-pre-line font-sans text-[13px] leading-[1.4] text-corpo"><b className="text-ink">{SCHEDA[lang].orari}:</b> {l.orari}</p>}
        <div className="mt-[7px] flex flex-wrap items-center gap-x-3.5 gap-y-1.5">
          {l.sito && <a href={l.sito} target="_blank" rel="noopener noreferrer" className={link}>{t.sito}</a>}
          {l.menu && <a href={l.menu} target="_blank" rel="noopener noreferrer" className={link}>{SCHEDA[lang].menu}</a>}
          {l.telefono && <a href={'tel:' + l.telefono.replace(/[^+0-9]/g, '')} className={link}>{l.telefono}</a>}
          <a href={mappa} target="_blank" rel="noopener noreferrer" className={link}>{t.mappa}</a>
          {/* Voti dei lettori: sondaggio e stelle dei membri (VotiGuida.tsx); fuori dalla guida non compare */}
          <div className="gg-voto"><VotiLocale chiave={chiaveGuida(l.area, l.nome)} nome={l.nome} lang={lang} /></div>
        </div>
      </div>
      <div className="w-[84px] shrink-0">
        {l.foto ? (
          <button type="button" aria-label={`${l.nome}: ${APRI_FOTO[lang]}`} onClick={() => { setAperta(true); grande.current?.showModal() }} className={`${arco} group cursor-zoom-in`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={l.foto} alt={altFoto(l, lang)} loading={i < 3 ? 'eager' : 'lazy'} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
          </button>
        ) : (
          <span className={`${arco} !flex items-center justify-center`} title={t.senzaFoto}>
            <span aria-hidden="true" className="font-cooper text-[32px] font-semibold leading-none text-[#7A5A12] dark:text-[#E9C77B]">{l.nome.replace(/^(L['’]|Ristorante |Pizzeria )/, '').charAt(0)}</span>
            <span className="sr-only">{t.senzaFoto}</span>
          </span>
        )}
        {/* Credito chiesto dal locale quando ci ha mandato la foto (es. «Foto: DA NOI») */}
        {l.foto && l.fotoCredito && <span className="mt-1 block text-center font-sans text-[11px] leading-[13px] text-corpo">{l.fotoCredito}</span>}
      </div>
      {l.foto && (
        <dialog ref={grande} onClose={() => setAperta(false)} onClick={e => { if (e.target === e.currentTarget) grande.current?.close() }}
          className="m-auto w-[min(920px,94vw)] overflow-hidden rounded-2xl bg-card p-0 text-ink backdrop:bg-black/70">
          {aperta && (
            <div>
              <div className="relative aspect-[3/2] bg-line">
                {l.fotoAltre?.length
                  ? <Carosello foto={[l.foto, ...l.fotoAltre]} nome={altFoto(l, lang)} lang={lang} />
                  // eslint-disable-next-line @next/next/no-img-element
                  : <img src={l.foto} alt={altFoto(l, lang)} className="block h-full w-full object-cover" />}
                {l.fotoCredito && <span className="absolute bottom-2 right-2 rounded bg-black/55 px-1.5 py-0.5 font-sans text-[11px] leading-4 text-white">{l.fotoCredito}</span>}
              </div>
              <div className="flex items-center justify-between gap-4 px-5 py-3.5">
                <p className="min-w-0 font-cooper text-[20px] font-semibold leading-tight">{l.nome}<span className="block font-sans text-[14px] font-normal text-corpo">{indirizzo}</span></p>
                <button type="button" onClick={() => grande.current?.close()} className="min-h-10 shrink-0 rounded-[10px] border-[1.5px] border-line px-3.5 font-sans text-[14px] font-semibold hover:border-ink">{P[lang].chiudi}</button>
              </div>
            </div>
          )}
        </dialog>
      )}
    </article>
  )
}
const SCHEDA: Record<Lang, { evidenza: string; fonte: string; menu: string; orari: string }> = {
  it: { evidenza: 'In evidenza', fonte: 'Scheda inviata dal locale', menu: 'Menù', orari: 'Orari' },
  de: { evidenza: 'Hervorgehoben', fonte: 'Vom Lokal eingereichtes Profil', menu: 'Speisekarte', orari: 'Öffnungszeiten' },
  fr: { evidenza: 'En vedette', fonte: 'Fiche envoyée par l’établissement', menu: 'Menu', orari: 'Horaires' },
  en: { evidenza: 'Featured', fonte: 'Profile sent by the venue', menu: 'Menu', orari: 'Opening hours' },
}
const APRI_FOTO: Record<Lang, string> = { it: 'apri la foto', de: 'Foto öffnen', fr: 'ouvrir la photo', en: 'open the photo' }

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

export type Posizione = ReturnType<typeof usePosizioneLettore>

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

// Elenco di ristoranti o pizzerie; largo = unico elenco della pagina, le schede vanno su due colonne
export function ListaLocali({ titolo, sotto, locali, lang, largo }: { titolo: string; sotto: string; locali: LocaleVicino[]; lang: Lang; largo?: boolean }) {
  if (!locali.length) return null
  return (
    <section className="min-w-0">
      <div className="flex items-baseline justify-between gap-3 border-b-[3px] border-double border-[#D8C7AE] pb-1.5 dark:border-[#8A7138]">
        <h2 className="font-cooper text-[21px] font-semibold leading-tight text-primary dark:text-[#E9C77B]">{titolo}</h2>
        {sotto && <p className="font-sans text-[12.5px] text-corpo">{sotto}</p>}
      </div>
      <div className={largo ? 'gg-lista gg-largo' : 'gg-lista'}>
        {locali.map((l, i) => <SchedaLocale key={`${l.nome}-${l.area}`} l={l} i={i} lang={lang} />)}
      </div>
    </section>
  )
}

export const PASSO = 6
/** Ricerca appena fatta da una pagina di citta: la guida generale si apre con la miniatura */
export const SS_RICERCA = 'gastro-ricerca'
export const GUIDE_CITTA: Record<Lang, string> = { it: 'La guida città per città', de: 'Der Führer Stadt für Stadt', fr: 'Le guide ville par ville', en: 'The guide city by city' }

// Barra unica della guida (versione D, Cirano 27.10.2026): titolo, menu delle citta, «Vicino a me» e
// filtro sulla stessa riga verde. Il CAP o la localita si scrivono scegliendo l'ultima voce del menu
// («Altro CAP o località…»): al posto del menu compare un campo nella barra, Invio cerca, Esc torna al
// menu. Sulle pagine di una citta (citta = 'basilea'...) cambiare citta porta alla pagina di quella
// citta; un CAP, la posizione del dispositivo o quella automatica portano alla guida generale.
// Dal 25.11.2026 ha i colori della cartina (guida-stile.ts): colonna accanto alla cartina nella guida
// generale, barra orizzontale nelle pagine delle citta. La posizione trovata e' in RigaPosizione.
// Bottone per l'iscrizione dei ristoranti (Cirano, 10.12.2026): stessa pagina delle mail, senza link personale.
const ISCRIVI: Record<Lang, { testo: string; href: string }> = {
  it: { testo: 'Inserisci il tuo ristorante', href: '/guida-ristoranti/iscrizione' },
  de: { testo: 'Ihr Restaurant eintragen', href: '/de/restaurantfuehrer/eintrag' },
  fr: { testo: 'Inscrire votre restaurant', href: '/fr/guide-restaurants/inscription' },
  en: { testo: 'Add your restaurant', href: '/en/restaurant-guide/listing' },
}
const B: Record<Lang, { altro: string; vicinoMe: string; auto: string; quando: string; sotto: string; annulla: string }> = {
  it: { altro: 'Altro CAP o località…', vicinoMe: 'Vicino a me', auto: 'Posizione automatica', quando: 'Guida di ottobre 2026', sotto: 'I ristoranti italiani da visitare per davvero in Svizzera', annulla: 'Torna al menu delle città' },
  de: { altro: 'Andere PLZ oder Ort…', vicinoMe: 'In meiner Nähe', auto: 'Automatischer Standort', quando: 'Führer vom Oktober 2026', sotto: 'Die italienischen Restaurants, die sich in der Schweiz wirklich lohnen', annulla: 'Zurück zur Städteliste' },
  fr: { altro: 'Autre NPA ou localité…', vicinoMe: 'Près de moi', auto: 'Position automatique', quando: "Guide d'octobre 2026", sotto: 'Les restaurants italiens à découvrir pour de vrai en Suisse', annulla: 'Revenir à la liste des villes' },
  en: { altro: 'Other postcode or place…', vicinoMe: 'Near me', auto: 'Automatic location', quando: 'Guide of October 2026', sotto: 'The Italian restaurants truly worth visiting in Switzerland', annulla: 'Back to the list of cities' },
}

// «Cerca locale» nel campo in alto (proposta A, Cirano 11.12.2026): scelta «Località | Nome del locale»
const NL: Record<Lang, { dove: string; nome: string; campo: string }> = {
  it: { dove: 'Località', nome: 'Nome del locale', campo: 'Cerca locale' },
  de: { dove: 'Ort', nome: 'Name des Lokals', campo: 'Lokal suchen' },
  fr: { dove: 'Localité', nome: "Nom de l'adresse", campo: 'Chercher une adresse' },
  en: { dove: 'Place', nome: 'Name of the place', campo: 'Search a place' },
}
export type CercaNome = { testo: string; onTesto: (s: string) => void; trovati: LocaleVicino[] | null }
export function BarraGuida({ lang, p, titolo, citta, slug, tipo, setTipo, nome }: {
  lang: Lang; p: Posizione; titolo: string; citta?: Citta; slug?: string; nome?: CercaNome
  tipo: 'tutti' | 'ristoranti' | 'pizzerie'; setTipo: (t: 'tutti' | 'ristoranti' | 'pizzerie') => void
}) {
  const t = T[lang], tp = P[lang], b = B[lang]
  // Sulla guida generale si parte dal campo CAP o localita (Cirano, 27.10.2026): la posizione
  // trovata (dispositivo, profilo, zona della home) resta il ripiego mostrato sotto. Il cursore va
  // nel campo solo con il mouse, per non aprire la tastiera del telefono. Anche con una zona o un
  // luogo gia' scelti la pagina si apre con il campo: i locali restano ordinati attorno a quel luogo.
  const [scrivi, setScrivi] = useState(!citta)
  const [modo, setModo] = useState<'dove' | 'nome'>('dove')
  const [tendina, setTendina] = useState(false)
  const nl = NL[lang]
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
  // (li' la cartina si apre gia' in miniatura: SS_RICERCA, letto da GuidaRistoranti)
  const alla = (href: string | null) => {
    if (!citta || !href) return
    try { sessionStorage.setItem(SS_RICERCA, '1') } catch { /* storage non disponibile */ }
    window.location.href = href
  }
  const qui = DISPONIBILI.find(c => c.nome[lang] === p.pos.nome && (p.pos.fonte === 'scelta' || p.pos.fonte === 'predefinita'))
  const valore = qui ? qui.k : 'qui'
  const schede: [typeof tipo, string][] = [['tutti', t.tutti], ['ristoranti', BREVE[lang]], ['pizzerie', t.pizzerie]]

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
  const nomeQui = valore === 'qui' && p.pronta ? nomePos(p.pos, lang).trim().toLowerCase() : ''
  const doppia = nomeQui ? DISPONIBILI.find(c => c.nome[lang].toLowerCase() === nomeQui) : undefined
  const pin = (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" />
    </svg>
  )
  return (
    <header className="gg-bar font-sans">
      <h1 className="font-cooper">{titolo}<small className="font-sans">{citta ? `${NOME_GUIDA} · ${b.quando}` : b.sotto}</small></h1>
      <a href={ISCRIVI[lang].href} className="gg-iscrivi" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, alignSelf: 'flex-start', minHeight: 44, padding: '0 18px', borderRadius: 12, background: '#CE2B37', color: '#fff', fontWeight: 700, fontSize: 15, textDecoration: 'none' }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>{ISCRIVI[lang].testo}
      </a>
      {nome && (
        <div role="group" className="gg-tipi">
          {(['dove', 'nome'] as const).map(m => <button key={m} type="button" aria-pressed={modo === m} onClick={() => { setModo(m); if (m === 'dove') nome.onTesto(''); setErrore('') }}>{m === 'dove' ? nl.dove : nl.nome}</button>)}
        </div>
      )}
      {nome && modo === 'nome' ? (
        <div className="gg-dove">
          <form onSubmit={e => { e.preventDefault(); setTendina(false) }} className="gg-campo">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <input autoFocus value={nome.testo} onChange={e => { nome.onTesto(e.target.value); setTendina(true) }} onFocus={() => setTendina(true)} onBlur={() => setTimeout(() => setTendina(false), 150)}
              placeholder={nl.campo} aria-label={nl.campo} autoComplete="off" onKeyDown={e => { if (e.key === 'Escape') { nome.onTesto(''); setTendina(false) } }} />
            {nome.testo && <button type="button" aria-label={b.annulla} onClick={() => nome.onTesto('')} className="gg-x">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>}
            <button type="submit" className="gg-cerca">{tp.cerca}</button>
          </form>
          {tendina && nome.trovati && nome.trovati.length > 0 && (
            <ul className="gg-tendina">
              {nome.trovati.slice(0, 6).map(l => (
                <li key={`${l.nome}-${l.area}`}>
                  <button type="button" onMouseDown={e => e.preventDefault()} onClick={() => { nome.onTesto(l.nome); setTendina(false) }}>
                    {l.foto ? <img src={l.foto} alt="" /> : <i />}
                    <span className="min-w-0"><b>{l.nome}</b><small>{l.localita}</small></span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : scrivi ? (
        <form onSubmit={conferma} className="gg-campo">
          {pin}
          <input ref={campo} autoFocus={daMenu} value={testo} onChange={e => setTesto(e.target.value)} placeholder={tp.campo} aria-label={tp.campo} autoComplete="postal-code"
            onKeyDown={e => { if (e.key === 'Escape') { setScrivi(false); setTesto(''); setErrore('') } }} />
          <button type="button" aria-label={b.annulla} title={b.annulla} onClick={() => { setScrivi(false); setTesto(''); setErrore('') }} className="gg-x">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
          <button type="submit" disabled={cerca} className="gg-cerca disabled:opacity-60">{tp.cerca}</button>
        </form>
      ) : (
        <label className="gg-campo">
          {pin}
          <span className="sr-only">{t.scegli}</span>
          <select value={doppia ? doppia.k : valore} onChange={e => scelta(e.target.value)}>
            {valore === 'qui' && !doppia && <option value="qui">{p.pronta ? nomePos(p.pos, lang) : tp.cerco}</option>}
            {DISPONIBILI.map(c => <option key={c.k} value={c.k}>{c.nome[lang]}</option>)}
            <option value="altro">{b.altro}</option>
            {p.manuale && <option value="auto">{b.auto}</option>}
          </select>
        </label>
      )}
      <button type="button" onClick={dispositivo} disabled={cerca} className="gg-vicino disabled:opacity-60">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="3.5" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /><circle cx="12" cy="12" r="7.5" /></svg>
        {b.vicinoMe}
      </button>
      <div role="group" aria-label={t.tipo} className="gg-tipi">
        {schede.map(([k, label]) => <button key={k} type="button" aria-pressed={tipo === k} onClick={() => setTipo(k)}>{label}</button>)}
      </div>
      {errore && <p role="alert" className="gg-errore">{errore}</p>}
    </header>
  )
}

// Nei filtri della colonna c'e' posto solo per il nome breve
const BREVE: Record<Lang, string> = { it: 'Ristoranti', de: 'Restaurants', fr: 'Restaurants', en: 'Restaurants' }

/** «Vicino a te: 5075 Hornussen · Dal tuo dispositivo · La selezione della redazione…» sotto la cornice */
export function RigaPosizione({ lang, p }: { lang: Lang; p: Posizione }) {
  return (
    <p className="font-sans text-[13px] leading-[1.5] text-corpo">
      {p.pronta && <>{P[lang].vicino}: <b className="text-ink">{nomePos(p.pos, lang)}</b> · {DA[lang][p.pos.fonte]} · </>}{T[lang].intro}
    </p>
  )
}

export function BottoneClassifica({ attiva, onCambia, testo }: { attiva: boolean; onCambia: () => void; testo: string }) {
  return (
    <button type="button" aria-pressed={attiva} onClick={onCambia} className="gg-classifica font-sans">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true"><path d="M8 21h8M12 17v4M7 4h10v4a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4" /></svg>
      {testo}
    </button>
  )
}
