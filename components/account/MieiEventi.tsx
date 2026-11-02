'use client'

import '@/lib/primo-del-mese'
import { useEffect, useState } from 'react'
import type { Lang } from '@/lib/i18n'
import FotoArtista from '@/components/account/FotoArtista'
import { nomeCittaFiltro, nomePaese } from '@/lib/eventi-i18n'

// Scheda "I miei eventi" dell'account: eventi preferiti, avvisi per artista e voti dati.
// Comprende quanto i membri avevano salvato sul vecchio sito (Base44), trascritto il 19.10.2026.
// API: tuttoitalia-platform/src/app/api/pubblico/eventi/miei/route.ts

export const ETICHETTA_MIEI_EVENTI: Record<Lang, string> = { it: 'I miei eventi', de: 'Meine Events', fr: 'Mes événements', en: 'My events' }

const T = {
  it: { preferiti: 'Eventi preferiti', nessunPreferito: 'Nessun evento salvato.', avvisi: 'Avvisi per artista', nessunAvviso: 'Nessun avviso attivo.', avvisoSotto: 'Ti scriviamo quando annunciamo un nuovo evento di questi artisti.', voti: 'I tuoi voti', nessunVoto: 'Non hai ancora votato nessun evento: lo trovi in fondo a ogni scheda evento.', togli: 'Togli', spegni: 'Spegni', apri: 'Apri l’evento', passato: 'concluso', attivi: 'Funzioni non ancora attive, riprova tra poco.' },
  de: { preferiti: 'Lieblingsevents', nessunPreferito: 'Keine gespeicherten Events.', avvisi: 'Künstler-Alerts', nessunAvviso: 'Keine aktiven Alerts.', avvisoSotto: 'Wir schreiben dir, wenn wir ein neues Event dieser Künstler ankündigen.', voti: 'Deine Bewertungen', nessunVoto: 'Du hast noch kein Event bewertet: das geht unten auf jeder Eventseite.', togli: 'Entfernen', spegni: 'Ausschalten', apri: 'Event öffnen', passato: 'vorbei', attivi: 'Noch nicht aktiv, bitte später nochmals versuchen.' },
  fr: { preferiti: 'Événements favoris', nessunPreferito: 'Aucun événement enregistré.', avvisi: 'Alertes par artiste', nessunAvviso: 'Aucune alerte active.', avvisoSotto: 'Nous t’écrivons quand nous annonçons un nouvel événement de ces artistes.', voti: 'Tes notes', nessunVoto: 'Tu n’as encore noté aucun événement : c’est en bas de chaque fiche.', togli: 'Retirer', spegni: 'Désactiver', apri: 'Ouvrir l’événement', passato: 'terminé', attivi: 'Pas encore actif, réessaie plus tard.' },
  en: { preferiti: 'Favourite events', nessunPreferito: 'No saved events.', avvisi: 'Artist alerts', nessunAvviso: 'No active alerts.', avvisoSotto: 'We write to you when we announce a new event by these artists.', voti: 'Your ratings', nessunVoto: 'You haven’t rated any event yet: you can do it at the bottom of every event page.', togli: 'Remove', spegni: 'Turn off', apri: 'Open the event', passato: 'past', attivi: 'Not active yet, please try again later.' },
}
const LOCALE: Record<Lang, string> = { it: 'it-CH', de: 'de-CH', fr: 'fr-CH', en: 'en-GB' }
const box = 'rounded-2xl border border-line bg-card p-5 sm:p-6'

type Ev = { evento_id: string; titolo: string; data: string | null; citta: string | null; venue: string | null; link: string; foto?: string | null }
type Dati = { attivo: boolean; preferiti: Ev[]; avvisi: { id: string; artista: string; categoria: string | null; luogo: string | null; paese: string | null; foto?: string | null }[]; voti: (Ev & { voto: number; commento: string | null })[] }

export default function MieiEventi({ lang, auth }: { lang: Lang; auth: (path: string, init?: RequestInit) => Promise<Response> }) {
  const t = T[lang] || T.it
  const [d, setD] = useState<Dati | null>(null)
  useEffect(() => { auth('eventi/miei').then(r => r.json()).then(setD).catch(() => setD({ attivo: false, preferiti: [], avvisi: [], voti: [] })) }, [auth])
  if (!d) return <div className="text-meta">…</div>
  if (!d.attivo) return <div className={box}><p className="text-corpo">{t.attivi}</p></div>

  const oggi = new Date().toISOString().slice(0, 10)
  const quando = (e: Ev) => [e.data ? new Date(`${e.data.slice(0, 10)}T12:00:00`).toLocaleDateString(LOCALE[lang], { day: 'numeric', month: 'long', year: 'numeric' }) : null, e.venue, e.citta].filter(Boolean).join(' · ')
  async function togliPreferito(id: string) {
    setD(x => x && { ...x, preferiti: x.preferiti.filter(p => p.evento_id !== id) })
    try { await auth(`eventi/miei?preferito=${encodeURIComponent(id)}`, { method: 'DELETE' }) } catch { /* */ }
  }
  async function spegniAvviso(id: string) {
    setD(x => x && { ...x, avvisi: x.avvisi.filter(a => a.id !== id) })
    try { await auth(`eventi/miei?avviso=${encodeURIComponent(id)}`, { method: 'DELETE' }) } catch { /* */ }
  }

  return (
    <div className="space-y-10">
      <section>
        <h2 className="font-cooper font-bold text-ink text-[20px] mb-3">{t.preferiti}</h2>
        {!d.preferiti.length ? <div className={box}><p className="text-corpo">{t.nessunPreferito}</p></div> : (
          <ul className="space-y-3">
            {d.preferiti.map(e => (
              <li key={e.evento_id} className={`${box} flex items-center justify-between gap-4`}>
                <FotoArtista src={e.foto} nome={e.titolo} />
                <div className="min-w-0 flex-1">
                  <a href={e.link} className="font-cooper font-semibold text-ink text-[16px] leading-snug hover:text-primary">{e.titolo}</a>
                  <p className="font-sans text-[14px] text-corpo mt-1">{quando(e)}{(e.data || '') < oggi ? ` · ${t.passato}` : ''}</p>
                </div>
                <button type="button" onClick={() => togliPreferito(e.evento_id)} className="shrink-0 self-start font-sans text-[14px] text-corpo hover:text-primary">{t.togli}</button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="font-cooper font-bold text-ink text-[20px]">{t.avvisi}</h2>
        <p className="font-sans text-[15px] text-corpo mt-1 mb-3">{t.avvisoSotto}</p>
        {!d.avvisi.length ? <div className={box}><p className="text-corpo">{t.nessunAvviso}</p></div> : (
          <ul className="grid sm:grid-cols-2 gap-3">
            {d.avvisi.map(a => (
              <li key={a.id} className={`${box} flex items-center gap-4`}>
                <FotoArtista src={a.foto} nome={a.artista} />
                <div className="min-w-0 flex-1">
                  <span className="block font-cooper font-semibold text-ink text-[17px] leading-snug first-letter:uppercase">{a.artista}</span>
                  {(a.luogo || a.paese) && <span className="block font-sans text-[14px] text-corpo mt-0.5">{nomeCittaFiltro(a.luogo || '', lang) || nomePaese(a.paese, lang)}</span>}
                  <button type="button" onClick={() => spegniAvviso(a.id)} aria-label={`${t.spegni}: ${a.artista}`} className="mt-1.5 font-sans text-[13px] text-corpo underline underline-offset-2 hover:text-primary">{t.spegni}</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="font-cooper font-bold text-ink text-[20px] mb-3">{t.voti}</h2>
        {!d.voti.length ? <div className={box}><p className="text-corpo">{t.nessunVoto}</p></div> : (
          <ul className="space-y-3">
            {d.voti.map(v => (
              <li key={v.evento_id} className={box}>
                <a href={v.link} className="font-cooper font-semibold text-ink text-[16px] leading-snug hover:text-primary">{v.titolo}</a>
                <p className="font-sans text-[14px] text-corpo mt-1">{quando(v)}</p>
                <p className="mt-2 font-sans text-[16px] text-[#b97c00]" aria-label={`${v.voto}/5`}>{'★'.repeat(v.voto)}<span className="text-meta">{'★'.repeat(5 - v.voto)}</span></p>
                {v.commento && <p className="font-sans text-[15px] text-corpo mt-1 whitespace-pre-line">{v.commento}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
