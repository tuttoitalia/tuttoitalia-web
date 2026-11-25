'use client'

import { useState } from 'react'
import { type Cantone, cantoneDi } from '@/lib/cartina-svizzera'
import { SEGNALATI, slugVoto, type LocaleSondaggio } from '@/lib/guida-voti'
import type { Lang } from '@/lib/i18n'
import { type Coord, distanzaKm } from '@/lib/luoghi-coord'
import { distanza } from './RistorantiCitta'
import { VotiLocale } from './VotiGuida'

// Locali segnalati dai lettori nella guida (Cirano, 25.11.2026: in cartina tutti i locali, non solo la selezione
// della redazione). Contano nei cantoni della cartina e stanno in una sezione loro sotto i due elenchi: non sono
// verificati dalla redazione, quindi niente foto, fonte o tipo. Fuori: chiusi, in Italia, senza posizione.
// Lo stesso locale scritto in piu' modi nel sondaggio compare una volta sola, con il nome piu' votato: stesso nome
// nello stesso punto, oppure stesso indirizzo e un nome dentro l'altro («Da Cono», «Da Cono il Galatea»).
export type LocaleLettori = LocaleSondaggio & { lat: number; lon: number; cantone: Cantone }

const visti: { nome: string; punto: string; via: string }[] = []
const unito = (s: string) => slugVoto(s).replace(/-/g, '')
export const LETTORI: LocaleLettori[] = [...SEGNALATI].sort((a, b) => b.voti - a.voti).flatMap(s => {
  if (s.lat == null || s.lon == null || s.chiuso || s.estero) return []
  const io = { nome: unito(s.nome), punto: `${s.lat.toFixed(3)}|${s.lon.toFixed(3)}`, via: s.indirizzo ? unito(`${s.indirizzo} ${s.cap || ''}`) : '' }
  const doppio = visti.some(v => (v.nome === io.nome && v.punto === io.punto)
    || (!!io.via && v.via === io.via && (v.nome.includes(io.nome) || io.nome.includes(v.nome))))
  const cantone = cantoneDi([s.lat, s.lon])
  if (!cantone || doppio) return []
  visti.push(io)
  return [{ ...s, lat: s.lat, lon: s.lon, cantone }]
})

export const PASSO_LETTORI = 12

const T: Record<Lang, { titolo: string; vicini: string; nota: string; mappa: string; sito: string; altri: string; circa: string }> = {
  it: { titolo: 'Segnalati dai lettori', vicini: 'I più vicini a te', nota: 'I locali indicati dai lettori nel nostro sondaggio. Non fanno parte della selezione della redazione.', mappa: 'Mappa', sito: 'Sito del locale', altri: 'Mostra altri locali', circa: 'indirizzo da confermare' },
  de: { titolo: 'Von Lesern empfohlen', vicini: 'Die nächsten bei dir', nota: 'Die Lokale, die unsere Leser in der Umfrage genannt haben. Sie gehören nicht zur Auswahl der Redaktion.', mappa: 'Karte', sito: 'Website des Lokals', altri: 'Weitere Lokale zeigen', circa: 'Adresse noch zu bestätigen' },
  fr: { titolo: 'Recommandés par les lecteurs', vicini: 'Les plus proches de toi', nota: 'Les adresses citées par nos lecteurs dans le sondage. Elles ne font pas partie de la sélection de la rédaction.', mappa: 'Carte', sito: "Site de l'établissement", altri: "Afficher plus d'adresses", circa: 'adresse à confirmer' },
  en: { titolo: 'Recommended by readers', vicini: 'The nearest to you', nota: 'Places named by our readers in the survey. They are not part of the editors’ selection.', mappa: 'Map', sito: 'Website', altri: 'Show more places', circa: 'address to be confirmed' },
}

/** Sezione «Segnalati dai lettori»: di un cantone (per voti) o i piu' vicini a un punto (per distanza). */
export default function LocaliLettori({ lang, cantone, da }: { lang: Lang; cantone: Cantone | null; da: Coord }) {
  const t = T[lang]
  const [quanti, setQuanti] = useState(PASSO_LETTORI)
  const tutti = cantone
    ? LETTORI.filter(l => l.cantone === cantone).map(l => ({ l, km: null as number | null }))
    : LETTORI.map(l => ({ l, km: distanzaKm(da, [l.lat, l.lon]) as number | null })).sort((a, b) => a.km! - b.km!)
  if (!tutti.length) return null
  const link = 'border-b-[1.5px] border-[#E9C77B] pb-px font-sans text-[13px] font-semibold text-ink hover:border-primary hover:text-primary dark:hover:border-[#F3DCA4] dark:hover:text-[#F3DCA4]'
  return (
    <section className="min-w-0" data-lettori={tutti.length}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 border-b-[3px] border-double border-[#D8C7AE] pb-1.5 dark:border-[#8A7138]">
        <h2 className="font-cooper text-[21px] font-semibold leading-tight text-primary dark:text-[#E9C77B]">{t.titolo}</h2>
        <p className="font-sans text-[12.5px] tabular-nums text-corpo">{cantone ? tutti.length : t.vicini}</p>
      </div>
      <p className="mt-2 font-sans text-[13px] leading-[1.45] text-corpo">{t.nota}</p>
      <ul className="gg-lista gg-largo">
        {tutti.slice(0, quanti).map(({ l, km }) => {
          const luogo = l.indirizzo ? `${l.indirizzo}, ${[l.cap, l.citta].filter(Boolean).join(' ')}` : l.citta || ''
          return (
            <li key={l.chiave} className="min-w-0 border-b border-line py-[11px]">
              <h3 className="font-cooper text-[17px] font-semibold leading-[1.15] text-ink">
                {l.nome}
                {km != null && <span className="ml-2 whitespace-nowrap font-sans text-[13px] font-semibold tabular-nums text-primary dark:text-[#E9C77B]">{distanza(km)}</span>}
              </h3>
              <p className="mt-0.5 font-sans text-[13px] leading-[18px] text-corpo">{luogo}{l.approx ? ` (${t.circa})` : ''}</p>
              <div className="mt-[6px] flex flex-wrap items-center gap-x-3.5 gap-y-1.5">
                {l.sito && <a href={l.sito} target="_blank" rel="noopener noreferrer" className={link}>{t.sito}</a>}
                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${l.nome}, ${luogo}`)}`} target="_blank" rel="noopener noreferrer" className={link}>{t.mappa}</a>
                <div className="gg-voto"><VotiLocale chiave={l.chiave} nome={l.nome} lang={lang} /></div>
              </div>
            </li>
          )
        })}
      </ul>
      {quanti < tutti.length && (
        <button type="button" onClick={() => setQuanti(q => q + PASSO_LETTORI * 2)}
          className="mt-4 min-h-11 rounded-[10px] border-[1.5px] border-line px-5 font-sans text-[15px] font-semibold text-ink hover:border-ink">{t.altri}</button>
      )}
    </section>
  )
}
