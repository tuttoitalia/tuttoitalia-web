'use client'

import { useEffect, useState } from 'react'
import type { Lang } from '@/lib/i18n'
import { HOME_HREF } from '@/lib/i18n'
import { api, apriAccesso } from '@/lib/community'
import { useMembro, btnPieno } from './Annunci'

type Giorno = { colazione: string; pranzo: string; spuntino: string; cena: string }

const T: Record<Lang, { titolo: string; intro: string; giorni: string[]; pasti: Record<keyof Giorno, string>; bloccato: string; diventa: string; registrati: string; nota: string }> = {
  it: { titolo: 'Il piano alimentare mediterraneo', intro: 'Sette giorni di menù bilanciati con i piatti della tradizione italiana. I primi due giorni sono per tutti, il piano completo è riservato ai Membri.', giorni: ['Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato', 'Domenica'], pasti: { colazione: 'Colazione', pranzo: 'Pranzo', spuntino: 'Spuntino', cena: 'Cena' }, bloccato: 'Gli altri giorni del piano sono riservati ai Membri.', diventa: 'Diventa Membro', registrati: 'Registrati gratis', nota: 'Indicazioni generali di alimentazione sana: non sostituiscono il parere del medico o del dietologo.' },
  de: { titolo: 'Der mediterrane Ernährungsplan', intro: 'Sieben Tage ausgewogene Menüs mit Gerichten der italienischen Tradition. Die ersten zwei Tage sind für alle, der vollständige Plan ist Mitgliedern vorbehalten.', giorni: ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'], pasti: { colazione: 'Frühstück', pranzo: 'Mittagessen', spuntino: 'Zwischenmahlzeit', cena: 'Abendessen' }, bloccato: 'Die weiteren Tage des Plans sind Mitgliedern vorbehalten.', diventa: 'Mitglied werden', registrati: 'Kostenlos registrieren', nota: 'Allgemeine Hinweise zu gesunder Ernährung: sie ersetzen keine ärztliche Beratung.' },
  fr: { titolo: 'Le plan alimentaire méditerranéen', intro: 'Sept jours de menus équilibrés avec les plats de la tradition italienne. Les deux premiers jours sont pour tous, le plan complet est réservé aux Membres.', giorni: ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'], pasti: { colazione: 'Petit-déjeuner', pranzo: 'Déjeuner', spuntino: 'Collation', cena: 'Dîner' }, bloccato: 'Les autres jours du plan sont réservés aux Membres.', diventa: 'Devenir Membre', registrati: 'Inscription gratuite', nota: 'Conseils généraux d\'alimentation saine : ils ne remplacent pas l\'avis d\'un médecin.' },
  en: { titolo: 'The Mediterranean meal plan', intro: 'Seven days of balanced menus with dishes from the Italian tradition. The first two days are for everyone, the full plan is for Members.', giorni: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], pasti: { colazione: 'Breakfast', pranzo: 'Lunch', spuntino: 'Snack', cena: 'Dinner' }, bloccato: 'The remaining days of the plan are for Members.', diventa: 'Become a Member', registrati: 'Register for free', nota: 'General healthy eating guidance: it does not replace advice from a doctor.' },
}

export default function PianoAlimentare({ lang }: { lang: Lang }) {
  const t = T[lang] || T.it
  const membro = useMembro()
  const [dati, setDati] = useState<{ giorni: Giorno[]; totale: number; completo: boolean } | null>(null)

  useEffect(() => { api('piano').then(r => r.ok && setDati(r.dati)).catch(() => {}) }, [membro?.token])

  return (
    <section className="mt-12" id="piano">
      <div className="bordered-title !mb-2"><h2 className="bt-heading">{t.titolo}</h2></div>
      <p className="font-sans text-[15px] leading-6 text-meta mb-5 max-w-3xl">{t.intro}</p>
      {!dati ? <p className="text-meta">…</p> : (
        <div className="grid md:grid-cols-2 gap-4">
          {Array.from({ length: dati.totale }).map((_, i) => {
            const g = dati.giorni[i]
            return (
              <div key={i} className={`rounded-2xl border border-line bg-card p-5 ${g ? '' : 'opacity-60'}`}>
                <div className="font-cooper font-bold text-ink text-[17px] mb-3">{t.giorni[i]}</div>
                {g ? (
                  <dl className="space-y-2">
                    {(Object.keys(t.pasti) as (keyof Giorno)[]).map(k => (
                      <div key={k} className="grid grid-cols-[110px_1fr] gap-3">
                        <dt className="font-cooper font-semibold text-primary text-[13px] uppercase tracking-[.06em] pt-0.5">{t.pasti[k]}</dt>
                        <dd className="font-sans text-[15px] leading-6 text-corpo">{g[k]}</dd>
                      </div>
                    ))}
                  </dl>
                ) : <div className="space-y-2">{[0, 1, 2, 3].map(x => <div key={x} className="h-4 rounded bg-line" style={{ width: `${85 - x * 12}%` }} />)}</div>}
              </div>
            )
          })}
        </div>
      )}
      {dati && !dati.completo && (
        <div className="mt-5 rounded-2xl bg-night text-white p-6 flex flex-wrap items-center justify-between gap-4">
          <p className="font-sans text-[16px] text-white/85">{t.bloccato}</p>
          {membro
            ? <a href={`${HOME_HREF[lang]}account?tab=membership`} className={btnPieno}>{t.diventa}</a>
            : <button type="button" onClick={() => apriAccesso('registra', { tipo: 'servizio', s: 'piano' })} className={btnPieno}>{t.registrati}</button>}
        </div>
      )}
      <p className="font-sans text-[13px] text-meta mt-4">{t.nota}</p>
    </section>
  )
}
