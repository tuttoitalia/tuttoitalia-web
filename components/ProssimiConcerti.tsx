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
  de: 'Ganzer Kalender',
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

  return (
    <section className="mt-8 border-line font-sans sm:border-t sm:pt-6">
      <h2 className="text-[19px] font-black tracking-[-.01em] text-ink mb-2">{TITOLO[lang]}</h2>
      {lista.length > 0 && (
        <ul>
          {lista.map(e => (
            <li key={e.id} className="border-b border-line">
              <Link href={eventoPathL(e.slug, lang)} className="group flex items-center gap-3.5 py-3">
                <span className="w-11 flex-none text-center leading-none">
                  <span className="block text-[10.5px] font-bold tracking-[.08em] text-primary">{mese(e.date!)}</span>
                  <span className="block text-[20px] font-black text-ink mt-1">{e.date!.slice(8, 10)}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-bold text-ink leading-snug group-hover:text-primary transition-colors">{e.title}</span>
                  <span className="block text-[13px] text-meta mt-0.5 truncate">{[nomeCitta(e.city, lang), e.venue].filter(Boolean).join(' · ')}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Link href={eventiPathL(lang)} className="mt-4 flex items-center justify-center gap-2 rounded-xl border-[1.5px] border-ink px-4 py-2.5 text-[14px] font-bold text-ink transition-colors hover:bg-ink hover:text-paper">
        {TUTTI[lang]} <span aria-hidden>→</span>
      </Link>
    </section>
  )
}
