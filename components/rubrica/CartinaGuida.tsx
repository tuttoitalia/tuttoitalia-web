'use client'

import CartinaSvizzera from '@/components/CartinaSvizzera'
import { CANTONI, type Cantone, datiCantone } from '@/lib/cartina-svizzera'
import type { Lang } from '@/lib/i18n'
import { idLocale, type LocaleVicino } from './RistorantiCitta'

// Cartina dei cantoni in cima alla guida ristoranti (Cirano, 25.11.2026): un tocco sul cantone e
// sotto restano i suoi locali. Dove la guida non ha ancora locali si vedono i piu' vicini al capoluogo.
const T: Record<Lang, {
  titolo: string; intro: string; scegli: string; tutta: string; locali: (n: number) => string; vuoto: string; vuotoLungo: string
  ristoranti: string; pizzerie: string; mappa: string; piu: string
}> = {
  it: { titolo: 'Scegli il cantone', intro: 'Tocca un cantone sulla cartina per vedere i suoi ristoranti italiani e le sue pizzerie.', scegli: 'Cantone', tutta: 'Tutta la Svizzera', locali: n => (n === 1 ? '1 locale' : `${n} locali`), vuoto: 'Vedi i più vicini', vuotoLungo: 'La guida non ha ancora locali in questo cantone. Qui sotto trovi i più vicini al capoluogo.', ristoranti: 'Ristoranti', pizzerie: 'Pizzerie', mappa: 'Cartina dei cantoni svizzeri', piu: 'Cantoni nella guida' },
  de: { titolo: 'Wähle den Kanton', intro: 'Tippe auf der Karte auf einen Kanton, um seine italienischen Restaurants und Pizzerien zu sehen.', scegli: 'Kanton', tutta: 'Ganze Schweiz', locali: n => (n === 1 ? '1 Lokal' : `${n} Lokale`), vuoto: 'Die nächsten ansehen', vuotoLungo: 'Der Führer hat in diesem Kanton noch keine Lokale. Unten findest du die nächsten rund um den Hauptort.', ristoranti: 'Restaurants', pizzerie: 'Pizzerien', mappa: 'Karte der Schweizer Kantone', piu: 'Kantone im Führer' },
  fr: { titolo: 'Choisis le canton', intro: 'Touche un canton sur la carte pour voir ses restaurants italiens et ses pizzerias.', scegli: 'Canton', tutta: 'Toute la Suisse', locali: n => (n === 1 ? '1 adresse' : `${n} adresses`), vuoto: 'Voir les plus proches', vuotoLungo: "Le guide n'a pas encore d'adresses dans ce canton. Voici ci-dessous les plus proches du chef-lieu.", ristoranti: 'Restaurants', pizzerie: 'Pizzerias', mappa: 'Carte des cantons suisses', piu: 'Cantons dans le guide' },
  en: { titolo: 'Choose the canton', intro: 'Tap a canton on the map to see its Italian restaurants and pizzerias.', scegli: 'Canton', tutta: 'All of Switzerland', locali: n => (n === 1 ? '1 place' : `${n} places`), vuoto: 'See the nearest', vuotoLungo: 'The guide has no places in this canton yet. Below are the nearest ones to its capital.', ristoranti: 'Restaurants', pizzerie: 'Pizzerias', mappa: 'Map of the Swiss cantons', piu: 'Cantons in the guide' },
}

export default function CartinaGuida({ lang, perCantone, scelto, onScegli, alLocale }: {
  lang: Lang
  perCantone: Map<Cantone, LocaleVicino[]>
  scelto: Cantone | null
  onScegli: (k: Cantone | null) => void
  /** Clic sul nome di un locale: la guida toglie il filtro ristoranti/pizzerie se nasconde la scheda */
  alLocale: () => void
}) {
  const t = T[lang]
  const c = datiCantone(scelto)
  const suoi = (scelto && perCantone.get(scelto)) || []
  const info = (k: Cantone) => { const n = perCantone.get(k)?.length || 0; return n ? t.locali(n) : t.vuoto }
  const ordine = [...CANTONI].sort((a, b) => a.nome[lang].localeCompare(b.nome[lang], lang))
  const conLocali = [...perCantone].sort((a, b) => b[1].length - a[1].length)
  const gruppo = (tipo: LocaleVicino['tipo'], titolo: string) => {
    const l = suoi.filter(x => x.tipo === tipo)
    return l.length > 0 && (
      <div>
        <h3 className="font-sans text-[13px] font-bold text-corpo">{titolo}</h3>
        <ul className="mt-1 flex flex-col">
          {l.map(x => (
            <li key={x.nome}>
              <a href={`#${idLocale(x)}`} onClick={alLocale} className="flex items-baseline justify-between gap-3 border-b border-line py-1.5 font-sans text-[15px] leading-5 text-ink hover:text-primary">
                <span className="min-w-0 font-semibold">{x.nome}</span>
                <span className="shrink-0 text-[13px] text-corpo">{x.localita}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    )
  }
  return (
    <section aria-label={t.titolo} className="grid gap-6 rounded-[18px] border border-line bg-card p-4 sm:p-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-8">
      <CartinaSvizzera lang={lang} etichetta={t.mappa} scelto={scelto} info={info} onScegli={k => onScegli(k === scelto ? null : k)} className="self-start" />
      <div className="flex min-w-0 flex-col gap-4">
        <div>
          <h2 className="font-cooper text-[24px] font-semibold leading-tight text-ink">{c ? c.nome[lang] : t.titolo}</h2>
          <p aria-live="polite" className="mt-1 font-sans text-[15px] leading-[1.5] text-corpo">{!c ? t.intro : suoi.length ? t.locali(suoi.length) : t.vuotoLungo}</p>
        </div>
        <label className="flex flex-col gap-1 font-sans text-[13px] font-bold text-corpo">
          {t.scegli}
          <select value={scelto || ''} onChange={e => onScegli((e.target.value || null) as Cantone | null)}
            className="min-h-11 w-full cursor-pointer rounded-[10px] border-[1.5px] border-line bg-card px-3 font-sans text-[16px] font-semibold text-ink">
            <option value="">{t.tutta}</option>
            {ordine.map(x => {
              const n = perCantone.get(x.k)?.length || 0
              return <option key={x.k} value={x.k}>{x.nome[lang]}{n ? ` (${n})` : ''}</option>
            })}
          </select>
        </label>
        {c ? (
          <>
            {gruppo('ristoranti', t.ristoranti)}
            {gruppo('pizzerie', t.pizzerie)}
            <button type="button" onClick={() => onScegli(null)}
              className="min-h-10 self-start rounded-[10px] border-[1.5px] border-line px-3.5 font-sans text-[14px] font-semibold text-ink hover:border-ink">{t.tutta}</button>
          </>
        ) : (
          <div>
            <h3 className="font-sans text-[13px] font-bold text-corpo">{t.piu}</h3>
            <ul className="mt-1 flex flex-col">
              {conLocali.map(([k, l]) => (
                <li key={k}>
                  <button type="button" onClick={() => onScegli(k)} className="flex w-full items-baseline justify-between gap-3 border-b border-line py-2 text-left font-sans text-[15px] leading-5 text-ink hover:text-primary">
                    <span className="font-semibold">{datiCantone(k)?.nome[lang]}</span>
                    <span className="shrink-0 text-[13px] text-corpo">{t.locali(l.length)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}
