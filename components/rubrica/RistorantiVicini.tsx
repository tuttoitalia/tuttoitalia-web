'use client'

import Link from '@/components/Link'
import { NOME_GUIDA } from '@/lib/guida-citta'
import type { Lang } from '@/lib/i18n'
import { BarraPosizione, DISPONIBILI, distanza, piuVicini, zurigo, type LocaleVicino } from './RistorantiCitta'
import { usePosizioneLettore } from './posizione-lettore'

// Riquadro nella colonna destra della rubrica Gastronomia, sotto gli appuntamenti: i 3 ristoranti
// italiani e le 3 pizzerie della guida piu' vicini al lettore, con i km, la posizione usata
// (posizione-lettore.ts) e «Cambia», poi il link alla guida completa (/rubrica/<slug>/guida).
// Qui il permesso di posizione non si chiede all'apertura: si usa solo se c'e' gia' o se il
// lettore tocca «Usa la mia posizione».
const T: Record<Lang, { titolo: string; ristoranti: string; pizzerie: string; scopri: string; iscrivi: string; iscriviHref: string }> = {
  it: { titolo: 'Il meglio vicino a te', ristoranti: 'Ristoranti italiani', pizzerie: 'Pizzerie', scopri: 'Tutta la guida vicino a te', iscrivi: 'Inserisci il tuo locale', iscriviHref: '/guida-ristoranti/iscrizione' },
  de: { titolo: 'Das Beste in deiner Nähe', ristoranti: 'Italienische Restaurants', pizzerie: 'Pizzerien', scopri: 'Der ganze Führer in deiner Nähe', iscrivi: 'Ihr Lokal eintragen', iscriviHref: '/de/restaurantfuehrer/eintrag' },
  fr: { titolo: 'Le meilleur près de toi', ristoranti: 'Restaurants italiens', pizzerie: 'Pizzerias', scopri: 'Tout le guide près de toi', iscrivi: 'Inscrire votre établissement', iscriviHref: '/fr/guide-restaurants/inscription' },
  en: { titolo: 'The best near you', ristoranti: 'Italian restaurants', pizzerie: 'Pizzerias', scopri: 'The whole guide near you', iscrivi: 'Add your restaurant', iscriviHref: '/en/restaurant-guide/listing' },
}

function Lista({ titolo, locali }: { titolo: string; locali: LocaleVicino[] }) {
  if (!locali.length) return null
  return (
    <div className="mt-3">
      <h3 className="font-cooper font-bold text-[12px] tracking-[.12em] uppercase text-primary">{titolo}</h3>
      <ol className="mt-1 divide-y divide-line">
        {locali.slice(0, 3).map((l, i) => (
          <li key={`${l.nome}-${l.area}`} className="py-2.5 flex gap-2.5">
            <span className="font-cooper font-bold text-[16px] leading-[22px] text-primary w-3.5 shrink-0 tabular-nums">{i + 1}</span>
            <div className="min-w-0">
              {l.sito
                ? <a href={l.sito} target="_blank" rel="noopener noreferrer" className="font-cooper font-semibold text-[16px] leading-[22px] text-ink hover:text-primary transition-colors">{l.nome}</a>
                : <span className="font-cooper font-semibold text-[16px] leading-[22px] text-ink">{l.nome}</span>}
              <p className="font-sans text-[13px] leading-[19px] text-corpo">
                {l.indirizzo}, {l.localita}{l.km != null && <> · <b className="font-bold text-ink tabular-nums">{distanza(l.km)}</b></>}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

export default function RistorantiVicini({ lang, slug }: { lang: Lang; slug: string }) {
  const p = usePosizioneLettore(lang, zurigo(lang), false)
  if (!DISPONIBILI.length) return null
  const t = T[lang]
  return (
    <section aria-labelledby="ristoranti-vicini" className="mb-6 rounded-xl border border-line bg-card p-4">
      <p className="mb-0.5 font-sans text-[13px] font-semibold leading-[18px] text-primary">{NOME_GUIDA}</p>
      <h2 id="ristoranti-vicini" className="mb-1.5 font-cooper font-bold text-[19px] leading-[22px] text-ink">{t.titolo}</h2>
      <BarraPosizione lang={lang} p={p} />
      <Lista titolo={t.ristoranti} locali={piuVicini(p.pos.c, 'ristoranti')} />
      <Lista titolo={t.pizzerie} locali={piuVicini(p.pos.c, 'pizzerie')} />
      <Link href={`/rubrica/${slug}/guida`}
        className="mt-3 inline-flex items-center gap-1.5 font-cooper font-bold text-[14px] leading-5 text-primary hover:underline underline-offset-2">
        {t.scopri}
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true" className="shrink-0"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
      </Link>
      {/* Bottone rosso per l'iscrizione dei locali (Cirano, 10.12.2026), come nella guida. */}
      <a href={t.iscriviHref} className="mt-4 flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#CE2B37] text-white font-bold text-[15px] no-underline hover:opacity-90">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>{t.iscrivi}
      </a>
    </section>
  )
}
