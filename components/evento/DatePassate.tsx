import '@/lib/primo-del-mese'
import Link from '@/components/Link'
import type { Evento } from '@/lib/eventi'
import type { Lang } from '@/lib/i18n'
import { eventoPathL, nomeCitta, nomePaese } from '@/lib/eventi-i18n'
import { imgW } from '@/lib/img'

// Date gia' svolte dello stesso artista, nella scheda di ogni evento (Cirano, 23.10.2026: «aggiungi anche le
// info sulle date passate, per Geolier ma anche per tutti gli altri eventi»). Righe compatte come
// l'archivio della ricerca: giorno grande, locandina, luogo e il link alla scheda.
const T: Record<Lang, { titolo: (n: string) => string; scheda: string; locale: string }> = {
  it: { titolo: n => `${n}: date già svolte`, scheda: 'Scheda', locale: 'it-CH' },
  de: { titolo: n => `${n}: vergangene Termine`, scheda: 'Details', locale: 'de-CH' },
  fr: { titolo: n => `${n} : dates passées`, scheda: 'Fiche', locale: 'fr-CH' },
  en: { titolo: n => `${n}: past dates`, scheda: 'Details', locale: 'en-GB' },
}

export default function DatePassate({ nome, eventi, lang }: { nome: string; eventi: Evento[]; lang: Lang }) {
  if (!eventi.length) return null
  const t = T[lang] || T.it
  const g = (d: string) => new Date(`${d.slice(0, 10)}T12:00:00`)
  return (
    <section aria-labelledby="ev-passate-titolo" className="mt-14">
      <div className="bordered-title flex-wrap gap-y-1">
        <h2 id="ev-passate-titolo" className="bt-heading">{t.titolo(nome)} <span className="font-sans text-[15px] font-normal text-meta">({eventi.length})</span></h2>
      </div>
      <ul className="grid gap-2.5 lg:grid-cols-2">
        {eventi.map(e => (
          <li key={e.id} className="min-w-0">
            <Link href={eventoPathL(e.slug, lang)} className="group grid grid-cols-[64px_56px_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-line bg-card p-3 hover:border-ink sm:gap-4">
              <span className="text-center font-sans leading-none">
                <b className="block text-[26px] font-extrabold text-ink">{e.date ? g(e.date).getDate() : '–'}</b>
                <span className="mt-1 block text-[11px] font-bold uppercase tracking-[.08em] text-primary">{e.date ? g(e.date).toLocaleDateString(t.locale, { month: 'short' }).replace('.', '') : ''}</span>
                <span className="block text-[11px] font-bold text-meta">{e.date?.slice(0, 4)}</span>
              </span>
              <span className="block aspect-[4/5] w-14 overflow-hidden rounded-lg bg-line">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {(e.image || e.locandina) && <img src={imgW((e.locandina || e.image)!, 160)} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover grayscale-[.3] transition group-hover:grayscale-0" />}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-sans text-[16px] font-bold text-ink group-hover:text-primary">{e.title}</span>
                <span className="block truncate font-sans text-[14px] text-corpo">{[e.venue, nomeCitta(e.city, lang), nomePaese(e.country, lang)].filter(Boolean).join(' · ')}</span>
              </span>
              <span className="hidden rounded-full border-[1.5px] border-ink px-3.5 py-1.5 font-sans text-[13px] font-bold text-ink sm:inline-block">{t.scheda}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
