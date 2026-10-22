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
export type Locale = { nome: string; indirizzo: string; cap: string; localita: string; sito?: string; fonte: string; fonteUrl?: string; nota?: string }
export type Elenco = { ristoranti: Locale[]; pizzerie: Locale[] }
export type Citta = 'zurigo' | 'basilea' | 'berna' | 'ginevra' | 'losanna' | 'lugano'

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'
const LS_CITTA = 'gastro-citta'

export const CITTA: { k: Citta; c: Coord; nome: Record<Lang, string> }[] = [
  { k: 'zurigo', c: [47.37, 8.54], nome: { it: 'Zurigo', de: 'Zürich', fr: 'Zurich', en: 'Zurich' } },
  { k: 'basilea', c: [47.56, 7.59], nome: { it: 'Basilea', de: 'Basel', fr: 'Bâle', en: 'Basel' } },
  { k: 'berna', c: [46.95, 7.45], nome: { it: 'Berna', de: 'Bern', fr: 'Berne', en: 'Bern' } },
  { k: 'ginevra', c: [46.20, 6.14], nome: { it: 'Ginevra', de: 'Genf', fr: 'Genève', en: 'Geneva' } },
  { k: 'losanna', c: [46.52, 6.63], nome: { it: 'Losanna', de: 'Lausanne', fr: 'Lausanne', en: 'Lausanne' } },
  { k: 'lugano', c: [46.00, 8.95], nome: { it: 'Lugano', de: 'Lugano', fr: 'Lugano', en: 'Lugano' } },
]

// Cantone del geo IP -> citta, quando la localita dell'IP non e' in lib/luoghi-coord.ts.
const CANTONE_CITTA: Record<string, Citta> = {
  ZH: 'zurigo', SH: 'zurigo', TG: 'zurigo', SG: 'zurigo', AR: 'zurigo', AI: 'zurigo', GL: 'zurigo', SZ: 'zurigo',
  ZG: 'zurigo', LU: 'zurigo', UR: 'zurigo', OW: 'zurigo', NW: 'zurigo', AG: 'zurigo', GR: 'zurigo',
  BS: 'basilea', BL: 'basilea', JU: 'basilea',
  BE: 'berna', SO: 'berna', FR: 'berna', NE: 'berna',
  GE: 'ginevra', VD: 'losanna', VS: 'losanna', TI: 'lugano',
}
const ZONA_CITTA: Record<string, Citta> = { tedesca: 'zurigo', francese: 'ginevra', italiana: 'lugano', italia: 'lugano' }

const T: Record<Lang, { titolo: (c: string) => string; ristoranti: string; pizzerie: string; vicina: string; fonte: string; sito: string; mappa: string; nota: string }> = {
  it: { titolo: c => `Mangiare italiano a ${c}`, ristoranti: 'Ristoranti italiani', pizzerie: 'Pizzerie', vicina: 'La città più vicina a te', fonte: 'Fonte', sito: 'Sito', mappa: 'Mappa', nota: 'Selezione della redazione tra i locali segnalati dalle guide indicate accanto a ogni nome.' },
  de: { titolo: c => `Italienisch essen in ${c}`, ristoranti: 'Italienische Restaurants', pizzerie: 'Pizzerien', vicina: 'Die Stadt in deiner Nähe', fonte: 'Quelle', sito: 'Website', mappa: 'Karte', nota: 'Auswahl der Redaktion aus den Lokalen, die von den jeweils genannten Führern empfohlen werden.' },
  fr: { titolo: c => `Manger italien à ${c}`, ristoranti: 'Restaurants italiens', pizzerie: 'Pizzerias', vicina: 'La ville la plus proche de toi', fonte: 'Source', sito: 'Site', mappa: 'Carte', nota: 'Sélection de la rédaction parmi les adresses recommandées par les guides indiqués à côté de chaque nom.' },
  en: { titolo: c => `Eating Italian in ${c}`, ristoranti: 'Italian restaurants', pizzerie: 'Pizzerias', vicina: 'The city nearest to you', fonte: 'Source', sito: 'Website', mappa: 'Map', nota: 'Selected by our editors from the places recommended by the guides shown next to each name.' },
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

const vicina = (p: Coord): Citta =>
  DISPONIBILI.map(c => ({ k: c.k, d: distanzaKm(p, c.c) })).sort((a, b) => a.d - b.d)[0]?.k || 'zurigo'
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
export function useCittaLettore() {
  const [citta, setCitta] = useState<Citta>(disponibile('zurigo') ? 'zurigo' : DISPONIBILI[0]?.k || 'zurigo')
  const [automatica, setAutomatica] = useState(false)
  // Localita da cui viene la scelta (IP o «Modifica posizione»), da mostrare al lettore
  const [luogo, setLuogo] = useState<{ nome: string; scelta: boolean } | null>(null)
  useEffect(() => {
    let annulla = false
    const scegli = (k: Citta, l?: { nome: string; scelta: boolean }) => { if (!annulla) { setCitta(k); setAutomatica(true); if (l?.nome) setLuogo(l) } }
    ;(async () => {
      const q = new URLSearchParams(window.location.search).get('citta')
      if (disponibile(q)) { setCitta(q); return }
      try {
        const salvata = localStorage.getItem(LS_CITTA)
        if (disponibile(salvata)) { setCitta(salvata); return }
      } catch {}
      try {
        const p = JSON.parse(localStorage.getItem(LS_POS) || 'null')
        if (p && p.z !== 'italia' && Number.isFinite(p.lat) && Number.isFinite(p.lon)) { scegli(vicina([p.lat, p.lon]), { nome: String(p.label || '').replace(/^d{4,5}s+/, ''), scelta: true }); return }
      } catch {}
      const g = await fetch(`${ADMIN}/api/pubblico/geo`).then(r => (r.ok ? r.json() : null)).catch(() => null)
      if (g?.country === 'CH') {
        const l = { nome: String(g.city || ''), scelta: false }
        const c = coordArticolo(l.nome)[0]
        if (c) { scegli(vicina(c), l); return }
        const k = CANTONE_CITTA[String(g.region || '').toUpperCase()]
        if (disponibile(k)) { scegli(k, l); return }
      }
      const z = ZONA_CITTA[document.documentElement.getAttribute('data-zona') || '']
      if (disponibile(z)) scegli(z)
    })()
    return () => { annulla = true }
  }, [])

  function cambia(k: Citta) {
    setCitta(k); setAutomatica(false); setLuogo(null)
    try { localStorage.setItem(LS_CITTA, k) } catch {}
  }
  return { citta, automatica, luogo, cambia }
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
        <h2 id="ristoranti-citta" className="bt-heading">{t.titolo(scelta.nome[lang])}</h2>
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
