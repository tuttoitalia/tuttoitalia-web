'use client'

import { useEffect, useState } from 'react'
import dati from '@/content/ristoranti-citta.json'
import type { Lang } from '@/lib/i18n'
import { LS_POS } from '@/lib/zona-head'
import { type Coord, coordArticolo, distanzaKm } from '@/lib/luoghi-coord'

// Guida della rubrica Gastronomia (/rubrica/<slug>/guida, 4 lingue): ristoranti italiani e
// pizzerie top della citta del lettore. Nella rubrica c'e' solo il riquadro a destra con
// 3 + 3 locali (RistorantiVicini.tsx), che porta qui. L'elenco e' curato dalla redazione in content/ristoranti-citta.json, solo
// locali segnalati da guide riconoscibili (Gambero Rosso, 50 Top Pizza, Michelin,
// Gault&Millau), con la fonte accanto a ogni nome. La citta si sceglie cosi':
// (1) quella cliccata dal lettore, (2) la posizione scritta in «Modifica posizione»
// (home, components/DallaTuaRegione.tsx), (3) il geo IP, (4) la zona sull'<html>.
// L'HTML statico mostra Zurigo; la scelta avviene nel browser.
export type Locale = { nome: string; indirizzo: string; cap: string; localita: string; sito?: string; fonte: string; fonteUrl?: string; nota?: string; lat?: number; lon?: number; foto?: string; fotoCredito?: string }
export type Elenco = { ristoranti: Locale[]; pizzerie: Locale[] }
export type Citta = 'zurigo' | 'basilea' | 'berna' | 'ginevra' | 'losanna' | 'lugano' | 'argovia'

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'
const LS_CITTA = 'gastro-citta'

// a = «a Zurigo» / «in Argovia» (titoli), di = «di Zurigo» / «dell'Argovia» (link alla guida).
type Frasi = Record<Lang, string>
const fr = (it: string, de: string, frn: string, en: string): Frasi => ({ it, de, fr: frn, en })
export const CITTA: { k: Citta; c: Coord; nome: Frasi; a: Frasi; di: Frasi }[] = [
  { k: 'zurigo', c: [47.37, 8.54], nome: fr('Zurigo', 'Zürich', 'Zurich', 'Zurich'), a: fr('a Zurigo', 'in Zürich', 'à Zurich', 'in Zurich'), di: fr('di Zurigo', 'in Zürich', 'à Zurich', 'in Zurich') },
  { k: 'argovia', c: [47.39, 8.04], nome: fr('Argovia', 'Aargau', 'Argovie', 'Aargau'), a: fr('in Argovia', 'im Aargau', 'en Argovie', 'in Aargau'), di: fr("dell'Argovia", 'im Aargau', 'en Argovie', 'in Aargau') },
  { k: 'basilea', c: [47.56, 7.59], nome: fr('Basilea', 'Basel', 'Bâle', 'Basel'), a: fr('a Basilea', 'in Basel', 'à Bâle', 'in Basel'), di: fr('di Basilea', 'in Basel', 'à Bâle', 'in Basel') },
  { k: 'berna', c: [46.95, 7.45], nome: fr('Berna', 'Bern', 'Berne', 'Bern'), a: fr('a Berna', 'in Bern', 'à Berne', 'in Bern'), di: fr('di Berna', 'in Bern', 'à Berne', 'in Bern') },
  { k: 'ginevra', c: [46.20, 6.14], nome: fr('Ginevra', 'Genf', 'Genève', 'Geneva'), a: fr('a Ginevra', 'in Genf', 'à Genève', 'in Geneva'), di: fr('di Ginevra', 'in Genf', 'à Genève', 'in Geneva') },
  { k: 'losanna', c: [46.52, 6.63], nome: fr('Losanna', 'Lausanne', 'Lausanne', 'Lausanne'), a: fr('a Losanna', 'in Lausanne', 'à Lausanne', 'in Lausanne'), di: fr('di Losanna', 'in Lausanne', 'à Lausanne', 'in Lausanne') },
  { k: 'lugano', c: [46.00, 8.95], nome: fr('Lugano', 'Lugano', 'Lugano', 'Lugano'), a: fr('a Lugano', 'in Lugano', 'à Lugano', 'in Lugano'), di: fr('di Lugano', 'in Lugano', 'à Lugano', 'in Lugano') },
]

// Cantone del geo IP -> citta, quando la localita dell'IP non e' in lib/luoghi-coord.ts.
const CANTONE_CITTA: Record<string, Citta> = {
  ZH: 'zurigo', SH: 'zurigo', TG: 'zurigo', SG: 'zurigo', AR: 'zurigo', AI: 'zurigo', GL: 'zurigo', SZ: 'zurigo',
  ZG: 'zurigo', LU: 'zurigo', UR: 'zurigo', OW: 'zurigo', NW: 'zurigo', AG: 'argovia', GR: 'zurigo',
  BS: 'basilea', BL: 'basilea', JU: 'basilea',
  BE: 'berna', SO: 'berna', FR: 'berna', NE: 'berna',
  GE: 'ginevra', VD: 'losanna', VS: 'losanna', TI: 'lugano',
}
const ZONA_CITTA: Record<string, Citta> = { tedesca: 'zurigo', francese: 'ginevra', italiana: 'lugano', italia: 'lugano' }

type Testi = {
  titolo: (c: string) => string; ristoranti: string; pizzerie: string; vicina: string; fonte: string; sito: string; mappa: string; nota: string
  occhiello: string; intro: string; tutti: string; locali: (n: number, a: string) => string; senzaFoto: string; scegli: string; tipo: string
}
const T: Record<Lang, Testi> = {
  it: { titolo: a => `Mangiare italiano ${a}`, ristoranti: 'Ristoranti italiani', pizzerie: 'Pizzerie', vicina: 'La città più vicina a te', fonte: 'Fonte', sito: 'Sito del locale', mappa: 'Mappa', nota: 'Selezione della redazione di tuttoItalia.ch tra i locali segnalati da Gambero Rosso Top Italian Restaurants, 50 Top Pizza, Guida Michelin e Gault&Millau. Dove manca una guida principale lo indichiamo come fonte secondaria.',
    occhiello: 'La guida di tuttoItalia · ottobre 2026', intro: 'La selezione della redazione tra i locali premiati da Gambero Rosso, 50 Top Pizza, Michelin e Gault&Millau. Ogni nome ha la sua fonte accanto.', tutti: 'Tutti', locali: (n, a) => `${n} locali ${a}`, senzaFoto: 'Foto richiesta al locale', scegli: 'Scegli la città', tipo: 'Tipo di locale' },
  de: { titolo: a => `Italienisch essen ${a}`, ristoranti: 'Italienische Restaurants', pizzerie: 'Pizzerien', vicina: 'Die Stadt in deiner Nähe', fonte: 'Quelle', sito: 'Website des Lokals', mappa: 'Karte', nota: 'Auswahl der Redaktion von tuttoItalia.ch aus den Lokalen, die Gambero Rosso Top Italian Restaurants, 50 Top Pizza, der Guide Michelin und Gault&Millau empfehlen. Fehlt ein grosser Führer, nennen wir die Quelle als sekundär.',
    occhiello: 'Der Führer von tuttoItalia · Oktober 2026', intro: 'Die Auswahl der Redaktion aus den Lokalen, die von Gambero Rosso, 50 Top Pizza, Michelin und Gault&Millau ausgezeichnet wurden. Neben jedem Namen steht die Quelle.', tutti: 'Alle', locali: (n, a) => `${n} Lokale ${a}`, senzaFoto: 'Foto beim Lokal angefragt', scegli: 'Stadt wählen', tipo: 'Art des Lokals' },
  fr: { titolo: a => `Manger italien ${a}`, ristoranti: 'Restaurants italiens', pizzerie: 'Pizzerias', vicina: 'La ville la plus proche de toi', fonte: 'Source', sito: "Site de l'établissement", mappa: 'Carte', nota: 'Sélection de la rédaction de tuttoItalia.ch parmi les adresses recommandées par Gambero Rosso Top Italian Restaurants, 50 Top Pizza, le Guide Michelin et Gault&Millau. Sans grand guide, la source est indiquée comme secondaire.',
    occhiello: 'Le guide de tuttoItalia · octobre 2026', intro: 'La sélection de la rédaction parmi les adresses distinguées par Gambero Rosso, 50 Top Pizza, Michelin et Gault&Millau. Chaque nom porte sa source.', tutti: 'Tous', locali: (n, a) => `${n} adresses ${a}`, senzaFoto: "Photo demandée à l'établissement", scegli: 'Choisis la ville', tipo: "Type d'établissement" },
  en: { titolo: a => `Eating Italian ${a}`, ristoranti: 'Italian restaurants', pizzerie: 'Pizzerias', vicina: 'The city nearest to you', fonte: 'Source', sito: 'Website', mappa: 'Map', nota: 'Selected by the tuttoItalia.ch editors from the places recommended by Gambero Rosso Top Italian Restaurants, 50 Top Pizza, the Michelin Guide and Gault&Millau. Where no major guide applies, the source is marked as secondary.',
    occhiello: 'The tuttoItalia guide · October 2026', intro: 'Our editors’ selection of places recognised by Gambero Rosso, 50 Top Pizza, Michelin and Gault&Millau. Each name shows its source.', tutti: 'All', locali: (n, a) => `${n} places ${a}`, senzaFoto: 'Photo requested from the venue', scegli: 'Choose the city', tipo: 'Type of venue' },
}

// Perche' si vede questa citta: «Zona automatica: Wettingen» (geo IP) o la posizione scritta dal lettore.
export const PERCHE: Record<Lang, (l: { nome: string; scelta: boolean }) => string> = {
  it: l => `${l.scelta ? 'Posizione scelta da te' : 'Zona automatica'}: ${l.nome}`,
  de: l => `${l.scelta ? 'Von dir gewählter Standort' : 'Automatische Region'}: ${l.nome}`,
  fr: l => `${l.scelta ? 'Position choisie par toi' : 'Zone automatique'}: ${l.nome}`,
  en: l => `${l.scelta ? 'Location chosen by you' : 'Automatic area'}: ${l.nome}`,
}

export const ELENCHI = (dati as { citta: Partial<Record<Citta, Elenco>> }).citta
export const DISPONIBILI = CITTA.filter(c => (ELENCHI[c.k]?.ristoranti?.length || 0) + (ELENCHI[c.k]?.pizzerie?.length || 0) > 0)

// Ogni locale con coordinate e la sua area: servono al riquadro (i piu' vicini al lettore) e a
// scegliere l'area della guida, quella del locale piu' vicino (da Wettingen: l'Argovia, non Zurigo).
export type LocaleVicino = Locale & { area: Citta; tipo: 'ristoranti' | 'pizzerie'; km?: number }
export const TUTTI: LocaleVicino[] = DISPONIBILI.flatMap(c => (['ristoranti', 'pizzerie'] as const).flatMap(tipo =>
  (ELENCHI[c.k]?.[tipo] || []).map(l => ({ ...l, area: c.k, tipo }))))
export const piuVicini = (p: Coord, tipo?: LocaleVicino['tipo']): LocaleVicino[] =>
  TUTTI.filter(l => (!tipo || l.tipo === tipo) && Number.isFinite(l.lat) && Number.isFinite(l.lon))
    .map(l => ({ ...l, km: distanzaKm(p, [l.lat!, l.lon!]) })).sort((a, b) => a.km! - b.km!)
const vicina = (p: Coord): Citta =>
  piuVicini(p)[0]?.area || DISPONIBILI.map(c => ({ k: c.k, d: distanzaKm(p, c.c) })).sort((a, b) => a.d - b.d)[0]?.k || 'zurigo'
export const disponibile = (k: unknown): k is Citta => DISPONIBILI.some(c => c.k === k)

// Scheda di un locale: foto in alto (o il riquadro «foto richiesta» finche' il locale non ce la
// manda), numero in classifica, nome, indirizzo, fonte (verde = guida principale, grigio =
// fonte secondaria), nota (solo in italiano) e i bottoni sito e mappa.
function SchedaLocale({ l, i, lang }: { l: Locale; i: number; lang: Lang }) {
  const t = T[lang]
  const indirizzo = `${l.indirizzo}, ${l.cap} ${l.localita}`
  const mappa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${l.nome}, ${indirizzo}`)}`
  const secondaria = /^Fonte secondaria/i.test(l.fonte)
  return (
    <article className="flex flex-col overflow-hidden rounded-[18px] border border-line bg-card">
      <div className="relative aspect-[3/2] bg-line">
        {l.foto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={l.foto} alt={l.nome} loading="lazy" className="block h-full w-full object-cover" />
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
        {lang === 'it' && l.nota && <p className="flex-1 font-sans text-[15.5px] leading-[1.6] text-ink">{l.nota}</p>}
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

function ListaLocali({ titolo, sotto, locali, lang }: { titolo: string; sotto: string; locali: Locale[]; lang: Lang }) {
  if (!locali.length) return null
  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b-[1.5px] border-black pb-3">
        <h2 className="font-cooper text-[28px] font-semibold leading-tight text-ink sm:text-[32px]">{titolo}</h2>
        <span className="font-sans text-[14px] text-corpo">{sotto}</span>
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {locali.map((l, i) => <SchedaLocale key={`${l.nome}-${i}`} l={l} i={i} lang={lang} />)}
      </div>
    </section>
  )
}

// Citta del lettore: quella scelta da lui (o ?citta= nell'indirizzo, dal link del riquadro
// nella rubrica), poi «Modifica posizione», poi geo IP, poi la zona. automatica = scelta dal sito.
// pos = coordinate del lettore (posizione scritta o IP), per i locali piu' vicini nel riquadro.
export function useCittaLettore() {
  const [citta, setCitta] = useState<Citta>(disponibile('zurigo') ? 'zurigo' : DISPONIBILI[0]?.k || 'zurigo')
  const [automatica, setAutomatica] = useState(false)
  // Localita da cui viene la scelta (IP o «Modifica posizione»), da mostrare al lettore
  const [luogo, setLuogo] = useState<{ nome: string; scelta: boolean } | null>(null)
  const [pos, setPos] = useState<Coord | null>(null)
  useEffect(() => {
    let annulla = false
    const scegli = (k: Citta, l?: { nome: string; scelta: boolean }, p?: Coord) => {
      if (annulla) return
      setCitta(k); setAutomatica(true)
      if (l?.nome) setLuogo(l)
      if (p) setPos(p)
    }
    ;(async () => {
      const q = new URLSearchParams(window.location.search).get('citta')
      if (disponibile(q)) { setCitta(q); return }
      try {
        const salvata = localStorage.getItem(LS_CITTA)
        if (disponibile(salvata)) { setCitta(salvata); return }
      } catch {}
      try {
        const p = JSON.parse(localStorage.getItem(LS_POS) || 'null')
        if (p && p.z !== 'italia' && Number.isFinite(p.lat) && Number.isFinite(p.lon)) {
          const c: Coord = [p.lat, p.lon]
          scegli(vicina(c), { nome: String(p.label || '').replace(/^\d{4,5}\s+/, ''), scelta: true }, c); return
        }
      } catch {}
      const g = await fetch(`${ADMIN}/api/pubblico/geo`).then(r => (r.ok ? r.json() : null)).catch(() => null)
      if (g?.country === 'CH') {
        const l = { nome: String(g.city || ''), scelta: false }
        const c: Coord | undefined = Number.isFinite(g.lat) && Number.isFinite(g.lon) ? [g.lat, g.lon] : coordArticolo(l.nome)[0]
        if (c) { scegli(vicina(c), l, c); return }
        const k = CANTONE_CITTA[String(g.region || '').toUpperCase()]
        if (disponibile(k)) { scegli(k, l); return }
      }
      const z = ZONA_CITTA[document.documentElement.getAttribute('data-zona') || '']
      if (disponibile(z)) scegli(z)
    })()
    return () => { annulla = true }
  }, [])

  function cambia(k: Citta) {
    setCitta(k); setAutomatica(false); setLuogo(null); setPos(null)
    try { localStorage.setItem(LS_CITTA, k) } catch {}
  }
  return { citta, automatica, luogo, pos, cambia }
}

export default function RistorantiCitta({ lang }: { lang: Lang }) {
  const { citta, automatica, luogo, cambia } = useCittaLettore()
  const [tipo, setTipo] = useState<'tutti' | 'ristoranti' | 'pizzerie'>('tutti')
  if (!DISPONIBILI.length) return null
  const t = T[lang]
  const scelta = CITTA.find(c => c.k === citta)!
  const elenco = ELENCHI[citta] || { ristoranti: [], pizzerie: [] }
  const r = elenco.ristoranti || [], p = elenco.pizzerie || []
  const schede: [typeof tipo, string][] = [['tutti', t.tutti], ['ristoranti', `${t.ristoranti} (${r.length})`], ['pizzerie', `${t.pizzerie} (${p.length})`]]

  return (
    <div className="container-tt flex flex-col gap-10 pb-12">
      {/* Testata verde scura: titolo con la citta, numeri, scelta della citta */}
      <header className="flex flex-col gap-7 rounded-3xl bg-[#0C3B26] px-6 py-10 text-white sm:px-10 sm:py-12">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex min-w-0 flex-[999_1_520px] flex-col gap-3.5">
            <p className="font-sans text-[12px] font-bold uppercase tracking-[0.16em] text-[#E9C77B]">{t.occhiello}</p>
            <h2 className="font-cooper text-[36px] font-semibold leading-[1.05] tracking-[-0.02em] sm:text-[56px]">{t.titolo(scelta.a[lang])}</h2>
            <p className="max-w-[620px] font-sans text-[17px] leading-[1.55] text-[#D5E3DA]">{t.intro}</p>
          </div>
          <div className="flex gap-7">
            <div className="flex flex-col"><span className="font-cooper text-[44px] font-semibold leading-none">{r.length}</span><span className="font-sans text-[13px] text-[#D5E3DA]">{t.ristoranti.toLowerCase()}</span></div>
            <div className="flex flex-col"><span className="font-cooper text-[44px] font-semibold leading-none">{p.length}</span><span className="font-sans text-[13px] text-[#D5E3DA]">{t.pizzerie.toLowerCase()}</span></div>
          </div>
        </div>
        <div role="group" aria-label={t.scegli} className="flex flex-wrap gap-2.5">
          {DISPONIBILI.map(c => {
            const on = c.k === citta
            return (
              <button key={c.k} type="button" aria-pressed={on} onClick={() => cambia(c.k)}
                className={`min-h-11 rounded-full border-[1.5px] px-5 font-sans text-[15px] transition-colors ${
                  on ? 'border-white bg-white font-bold text-[#0C3B26]' : 'border-[#4E7A63] font-semibold text-white hover:border-white'
                }`}>
                {c.nome[lang]}
              </button>
            )
          })}
        </div>
        {automatica && (
          <p className="flex items-center gap-2 font-sans text-[14px] text-[#D5E3DA]">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#E9C77B" strokeWidth="2" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
            {luogo ? PERCHE[lang](luogo) : t.vicina}
          </p>
        )}
      </header>

      {/* Filtro: tutti, solo ristoranti, solo pizzerie */}
      <div role="group" aria-label={t.tipo} className="flex flex-wrap gap-1.5 self-start rounded-[14px] bg-line p-1.5">
        {schede.map(([k, label]) => (
          <button key={k} type="button" aria-pressed={tipo === k} onClick={() => setTipo(k)}
            className={`min-h-11 rounded-[10px] px-4 font-sans text-[15px] ${tipo === k ? 'bg-white font-bold text-ink shadow-[0_1px_3px_rgba(0,0,0,0.12)]' : 'font-semibold text-corpo hover:text-ink'}`}>
            {label}
          </button>
        ))}
      </div>

      {tipo !== 'pizzerie' && <ListaLocali titolo={t.ristoranti} sotto={t.locali(r.length, scelta.a[lang])} locali={r} lang={lang} />}
      {tipo !== 'ristoranti' && <ListaLocali titolo={t.pizzerie} sotto={t.locali(p.length, scelta.a[lang])} locali={p} lang={lang} />}

      <p className="border-t border-line pt-5 font-sans text-[14px] leading-[1.6] text-corpo">{t.nota}</p>
    </div>
  )
}
