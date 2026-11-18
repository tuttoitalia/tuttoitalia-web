// «Prossimi concerti in Svizzera» in fondo agli articoli sui concerti (Cirano, 18.11.2026, soluzione C):
// prende il posto della frase verde verso il calendario, che sembrava l'ultima riga dell'articolo.
// I tre prossimi concerti in Svizzera dal calendario (esclusi quelli già nel box dell'articolo)
// e il bottone «Calendario completo». Calcolato nella build: si aggiorna a ogni rebuild.
import Link from '@/components/Link'
import { tuttiEventi } from '@/lib/eventi'
import { eventiPathL, eventoPathL, nomeCitta, LOCALE } from '@/lib/eventi-i18n'
import type { Lang } from '@/lib/i18n'

const TITOLO: Record<Lang, string> = {
  it: 'Prossimi concerti in Svizzera',
  de: 'Nächste Konzerte in der Schweiz',
  fr: 'Prochains concerts en Suisse',
  en: 'Upcoming concerts in Switzerland',
}
const TUTTI: Record<Lang, string> = {
  it: 'Calendario completo',
  de: 'Mehr Konzerte',
  fr: 'Agenda complet',
  en: 'Full calendar',
}

export default function ProssimiConcerti({ lang, escludi = [] }: { lang: Lang; escludi?: string[] }) {
  const oggi = new Date().toISOString().slice(0, 10)
  const via = new Set(escludi)
  const lista = tuttiEventi()
    .filter(e => e.country === 'Svizzera' && e.category === 'Concerto' && e.date && e.date >= oggi && !via.has(e.id))
    .slice(0, 3)
  const mese = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString(LOCALE[lang], { month: 'short', timeZone: 'UTC' }).replace(/\.$/, '').toUpperCase()

  // scheda grigia morbida, date a foglietto di calendario e bottone pieno (Cirano, 18.11.2026, fondo B della
  // simulazione https://claude.ai/artifact/6N2WfQ7tHzgDd5nCYgEJDQ)
  return (
    <section className="mt-3 rounded-2xl bg-[#f4f4f2] px-4 pb-4 pt-4 font-sans dark:bg-card sm:mt-8 sm:px-5 sm:pb-5">
      <h2 className="m-0 text-[12px] font-extrabold uppercase tracking-[.13em] text-meta">{TITOLO[lang]}</h2>
      {lista.length > 0 && (
        <ul className="mt-1.5 divide-y divide-line">
          {lista.map(e => (
            <li key={e.id}>
              <Link href={eventoPathL(e.slug, lang)} className="group flex items-center gap-3.5 py-2.5">
                <span className="w-[46px] flex-none overflow-hidden rounded-[10px] border border-line bg-card text-center leading-none">
                  <span className="block bg-primary pb-[3px] pt-1 text-[10px] font-extrabold tracking-[.12em] text-white">{mese(e.date!)}</span>
                  <span className="block pb-[5px] pt-1 text-[20px] font-black text-ink">{e.date!.slice(8, 10)}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15.5px] font-bold leading-snug text-ink transition-colors group-hover:text-primary">{e.title}</span>
                  <span className="mt-0.5 block truncate text-[13px] text-meta">{[nomeCitta(e.city, lang), e.venue].filter(Boolean).join(' · ')}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Link href={eventiPathL(lang)} className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-ink px-4 py-3 text-[14.5px] font-bold text-page transition-opacity hover:opacity-90">
        {TUTTI[lang]} <span aria-hidden>→</span>
      </Link>
    </section>
  )
}
