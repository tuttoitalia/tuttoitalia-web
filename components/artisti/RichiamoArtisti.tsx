import Link from '@/components/Link'
import type { Lang } from '@/lib/i18n'
import { fmtData } from '@/lib/content'
import { elencoArtisti, type VoceArtista } from '@/lib/artista-evento'
import { artistiPathL, dataEv, nomeCittaFiltro } from '@/lib/eventi-i18n'
import { imgProps } from '@/lib/img'

// Richiamo alle pagine /artisti nelle rubriche Musica ed Eventi (quattro lingue): un riquadro
// con gli artisti che hanno date in programma (la data in Svizzera per prima) e il link
// all'elenco completo, dove si attivano anche gli avvisi per citta' o paese.

const T: Record<Lang, { occhiello: string; titolo: string; testo: string; tutti: string; date: (n: number) => string; avviso: string }> = {
  it: {
    occhiello: 'Artisti e tour', titolo: 'Tutte le date dei tuoi artisti italiani',
    testo: 'Concerti in Svizzera, in Italia e nel mondo, aggiornati ogni giorno. Scegli la tua città: ti avvisiamo appena un artista annuncia una data vicino a te.',
    tutti: 'Scopri tutti gli artisti', date: n => (n === 1 ? '1 data' : `${n} date`), avviso: 'Avvisi per città o Paese',
  },
  de: {
    occhiello: 'Künstler und Tourneen', titolo: 'Alle Termine deiner italienischen Künstler',
    testo: 'Konzerte in der Schweiz, in Italien und weltweit, täglich aktualisiert. Wähle deine Stadt: Wir benachrichtigen dich, sobald ein Künstler einen Termin in deiner Nähe ankündigt.',
    tutti: 'Alle Künstler entdecken', date: n => (n === 1 ? '1 Termin' : `${n} Termine`), avviso: 'Alerts nach Stadt oder Land',
  },
  fr: {
    occhiello: 'Artistes et tournées', titolo: 'Toutes les dates de tes artistes italiens',
    testo: 'Concerts en Suisse, en Italie et dans le monde, mis à jour chaque jour. Choisis ta ville : nous te prévenons dès qu’un artiste annonce une date près de chez toi.',
    tutti: 'Découvrir tous les artistes', date: n => (n === 1 ? '1 date' : `${n} dates`), avviso: 'Alertes par ville ou pays',
  },
  en: {
    occhiello: 'Artists and tours', titolo: 'Every date of your Italian artists',
    testo: 'Concerts in Switzerland, in Italy and worldwide, updated every day. Pick your city: we let you know as soon as an artist announces a date near you.',
    tutti: 'Discover all artists', date: n => (n === 1 ? '1 date' : `${n} dates`), avviso: 'Alerts by city or country',
  },
}

const dataL = (d: string, lang: Lang) => (lang === 'it' ? fmtData(d, 'it') : dataEv(d, lang))

export default function RichiamoArtisti({ lang = 'it' }: { lang?: Lang }) {
  let voci: VoceArtista[] = []
  try { voci = elencoArtisti() } catch { voci = [] }
  if (!voci.length) return null
  const t = T[lang]
  // prima chi suona in Svizzera, poi chi ha date altrove, in ordine di data
  const scelti = voci.filter(v => v.date > 0)
    .sort((a, b) => Number(!a.svizzera) - Number(!b.svizzera)
      || ((a.svizzera || a.prossima)?.data || '').localeCompare((b.svizzera || b.prossima)?.data || ''))
    .slice(0, 4)

  return (
    <section aria-labelledby="richiamo-artisti" className="container-tt mt-12">
      <div className="relative overflow-hidden rounded-[26px] bg-[radial-gradient(120%_140%_at_0%_0%,#1f9d64_0%,#0b5c37_45%,#062a1a_100%)] text-white p-6 sm:p-10 shadow-[0_30px_60px_-30px_rgba(6,42,26,.85)]">
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 w-[320px] h-[320px] rounded-full bg-[#f5c542]/15 blur-3xl" />
        <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,560px)] items-center">
          <div>
            <p className="font-sans text-[12.5px] font-bold uppercase tracking-[.14em] text-[#f5c542]">{t.occhiello}</p>
            <h2 id="richiamo-artisti" className="font-cooper font-bold text-[28px] leading-[34px] sm:text-[36px] sm:leading-[42px] tracking-[-.02em] mt-2">{t.titolo}</h2>
            <p className="font-sans text-[16px] sm:text-[17px] leading-[26px] text-white/90 mt-3 max-w-[560px]">{t.testo}</p>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Link href={artistiPathL(lang)}
                className="inline-flex items-center gap-2 h-[48px] px-6 rounded-full bg-white text-[#0b2a1c] font-sans font-bold text-[15px] shadow-[0_6px_18px_-8px_rgba(0,0,0,.45)] hover:-translate-y-[1px] transition-transform">
                {t.tutti}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </Link>
              <span className="inline-flex items-center gap-2 font-sans text-[14px] font-semibold text-white/90">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f5c542" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" /></svg>
                {t.avviso}
              </span>
            </div>
          </div>
          {scelti.length > 0 && (
            <ul className="grid grid-cols-2 gap-3">
              {scelti.map(v => {
                const r = v.svizzera || v.prossima
                return (
                  <li key={v.slug}>
                    <Link href={artistiPathL(lang, `/${v.slug}`)}
                      className="group flex items-center gap-3 rounded-2xl bg-white/[.08] ring-1 ring-white/20 p-2.5 pr-3 hover:bg-white/[.14] transition-colors">
                      <span className="w-[52px] h-[52px] flex-none rounded-xl overflow-hidden bg-white/15 grid place-items-center font-cooper font-bold text-[22px]">
                        {v.foto
                          /* eslint-disable-next-line @next/next/no-img-element */
                          ? <img {...imgProps(v.foto, '52px', [120])} alt="" loading="lazy" className="w-full h-full object-cover" />
                          : v.nome.charAt(0)}
                      </span>
                      <span className="min-w-0">
                        <span className="block font-sans font-bold text-[15px] leading-5 truncate">{v.nome}</span>
                        {r && <span className="block font-sans text-[13px] leading-[18px] text-white/85 truncate">{dataL(r.data, lang)} · {nomeCittaFiltro(r.citta, lang)}</span>}
                        <span className="block font-sans text-[12.5px] leading-[18px] text-[#f5c542] font-semibold">{t.date(v.date)}</span>
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
