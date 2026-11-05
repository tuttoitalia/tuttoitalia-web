'use client'

import type { Lang } from '@/lib/i18n'
import { HOME_HREF } from '@/lib/i18n'
import { ZONE, ZONA_LABEL, type Zona } from '@/lib/regioni'
import { SS_KEY, LS_POS } from '@/lib/zona-head'
import { TM } from './testi'

// «La tua edizione» sulla pagina /membri (idea dalla scelta del quotidiano locale di QN, 05.11.2026).
// Usa la personalizzazione regionale che c'e' gia': la scelta vale per la sessione, come il
// selettore della fascia «Dalla tua regione» in home; per tenerla sempre serve il CAP nell'account.
export default function Edizioni({ lang }: { lang: Lang }) {
  const t = (TM[lang] || TM.it).edizioni
  const home = HOME_HREF[lang]

  function scegli(z: Zona) {
    try { sessionStorage.setItem(SS_KEY, z); localStorage.removeItem(LS_POS) } catch {}
  }

  return (
    <section className="mt-14">
      <div className="max-w-2xl">
        <div className="font-cooper font-bold text-[12px] uppercase tracking-[.14em] text-[rgb(var(--ev-verde-testo))]">{t.kicker}</div>
        <h2 className="font-cooper font-bold text-ink text-[26px] sm:text-[30px] leading-[1.15] mt-2">{t.titolo}</h2>
        <p className="font-sans text-[16px] leading-7 text-corpo mt-2">{t.testo}</p>
      </div>
      <div className="grid sm:grid-cols-3 gap-4 mt-6">
        {ZONE.map(z => (
          <a key={z} href={home} onClick={() => scegli(z)}
            className="group rounded-[20px] border border-line bg-card p-5 flex flex-col hover:border-[rgb(var(--ev-verde))] transition-colors">
            <span className="font-cooper font-bold text-ink text-[18px]">{ZONA_LABEL[z][lang]}</span>
            <span className="font-sans text-[14px] leading-[21px] text-corpo mt-1 flex-1">{t.luoghi[z]}</span>
            <span className="font-sans font-semibold text-[14px] text-[rgb(var(--ev-verde-testo))] mt-4 group-hover:underline underline-offset-2">{t.prova} &rarr;</span>
          </a>
        ))}
      </div>
      <p className="font-sans text-[14px] text-meta mt-4">
        {t.sempre} <a href={`${home}account?tab=newsletter`} className="ev-link font-semibold">{t.account}</a>
      </p>
    </section>
  )
}
