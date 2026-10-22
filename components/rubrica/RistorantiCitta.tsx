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
export type Locale = { nome: string; indirizzo: string; cap: string; localita: string; sito?: string; fonte: string; fonteUrl?: string; nota?: string; lat?: number; lon?: number }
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

const T: Record<Lang, { titolo: (c: string) => string; ristoranti: string; pizzerie: string; vicina: string; fonte: string; sito: string; mappa: string; nota: string }> = {
  it: { titolo: a => `Mangiare italiano ${a}`, ristoranti: 'Ristoranti italiani', pizzerie: 'Pizzerie', vicina: 'La città più vicina a te', fonte: 'Fonte', sito: 'Sito', mappa: 'Mappa', nota: 'Selezione della redazione tra i locali segnalati dalle guide indicate accanto a ogni nome.' },
  de: { titolo: a => `Italienisch essen ${a}`, ristoranti: 'Italienische Restaurants', pizzerie: 'Pizzerien', vicina: 'Die Stadt in deiner Nähe', fonte: 'Quelle', sito: 'Website', mappa: 'Karte', nota: 'Auswahl der Redaktion aus den Lokalen, die von den jeweils genannten Führern empfohlen werden.' },
  fr: { titolo: a => `Manger italien ${a}`, ristoranti: 'Restaurants italiens', pizzerie: 'Pizzerias', vicina: 'La ville la plus proche de toi', fonte: 'Source', sito: 'Site', mappa: 'Carte', nota: 'Sélection de la rédaction parmi les adresses recommandées par les guides indiqués à côté de chaque nom.' },
  en: { titolo: a => `Eating Italian ${a}`, ristoranti: 'Italian restaurants', pizzerie: 'Pizzerias', vicina: 'The city nearest to you', fonte: 'Source', sito: 'Website', mappa: 'Map', nota: 'Selected by our editors from the places recommended by the guides shown next to each name.' },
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

function ListaLocali({ titolo, locali, lang }: { titolo: string; locali: Locale[]; lang: Lang }) {
  if (!locali.length) return null
  const t = T[lang]
  return (
    <div className="min-w-0">
      <h3 className="font-cooper font-bold text-[13px] tracking-[.12em] uppercase text-primary mb-1">{titolo}</h3>
      <ol className="divide-y divide-line border-y border-line">
        {locali.map((l, i) => {
          const indirizzo = `${l.indirizzo}, ${l.cap} ${l.localita}`
          const mappa = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${l.nome}, ${indirizzo}`)}`
          return (
            <li key={`${l.nome}-${i}`} className="py-4 flex gap-3">
              <span className="font-cooper font-bold text-[18px] leading-6 text-primary w-5 shrink-0 tabular-nums">{i + 1}</span>
              <div className="min-w-0">
                <p className="font-cooper font-semibold text-ink text-[17px] leading-6">{l.nome}</p>
                <p className="font-sans text-[14px] leading-[21px] text-corpo mt-0.5">{indirizzo}</p>
                {lang === 'it' && l.nota && <p className="font-sans text-[15px] leading-[23px] text-corpo mt-1.5">{l.nota}</p>}
                <p className="font-sans text-[13px] leading-5 text-meta mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
                  {l.sito && <a href={l.sito} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-2">{t.sito}</a>}
                  <a href={mappa} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-2">{t.mappa}</a>
                  <span>
                    {t.fonte}:{' '}
                    {l.fonteUrl ? <a href={l.fonteUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-primary">{l.fonte}</a> : l.fonte}
                  </span>
                </p>
              </div>
            </li>
          )
        })}
      </ol>
    </div>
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
  if (!DISPONIBILI.length) return null
  const t = T[lang]
  const scelta = CITTA.find(c => c.k === citta)!
  const elenco = ELENCHI[citta] || { ristoranti: [], pizzerie: [] }

  return (
    <section className="container-tt py-8 border-b border-line" aria-labelledby="ristoranti-citta">
      <div className="bordered-title !border-t-0 !pt-0 !mb-4">
        <h2 id="ristoranti-citta" className="bt-heading">{t.titolo(scelta.a[lang])}</h2>
      </div>
      <div className="flex flex-wrap items-center gap-2 mb-6">
        {DISPONIBILI.map(c => {
          const on = c.k === citta
          return (
            <button key={c.k} type="button" aria-pressed={on} onClick={() => cambia(c.k)}
              className={`font-cooper font-semibold text-[14px] px-4 py-2 rounded-full border transition-colors ${
                on ? 'bg-primary border-primary text-white' : 'border-line text-corpo hover:border-primary hover:text-primary'
              }`}>
              {c.nome[lang]}
            </button>
          )
        })}
        {automatica && <span className="meta-text ml-1">{luogo ? PERCHE[lang](luogo) : t.vicina}</span>}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-[37px] gap-y-8">
        <ListaLocali titolo={t.ristoranti} locali={elenco.ristoranti || []} lang={lang} />
        <ListaLocali titolo={t.pizzerie} locali={elenco.pizzerie || []} lang={lang} />
      </div>
      <p className="meta-text mt-5">{t.nota}</p>
    </section>
  )
}
