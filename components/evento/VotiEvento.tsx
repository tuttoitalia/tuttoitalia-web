'use client'

import '@/lib/primo-del-mese'
import { eRobot } from '@/lib/robot'
import { useCallback, useEffect, useState } from 'react'
import { leggiMembro, salvaMembro, type Membro } from '@/lib/membro'
import { senzaTrattinoDeep } from '@/lib/senza-trattino.mjs'
import type { Lang } from '@/lib/i18n'

// Voti dei membri sulla scheda evento: da 1 a 5 stelle con commento facoltativo.
// Un voto per membro e per evento (rivotare lo aggiorna). Dati e regole nel gestionale:
// tuttoitalia-platform/src/app/api/pubblico/eventi/voti/route.ts. Comprende i voti trascritti da Base44.

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'

const TV = {
  it: {
    titolo: 'Il voto dei lettori', lab: 'Voto dei lettori', vota: 'Vota questo evento', nessunoBreve: 'Ancora nessun voto', serve: 'Serve l’account gratuito.', sotto: 'Ci sei stato o ci andrai? Dai il tuo voto da 1 a 5 stelle.', nessuno: 'Ancora nessun voto: il primo può essere il tuo.',
    voti: (n: number) => (n === 1 ? '1 voto' : `${n} voti`), tuoVoto: 'Il tuo voto', commento: 'Due righe sull’evento (facoltativo)', salva: 'Vota', aggiorna: 'Aggiorna il voto', togli: 'Togli il mio voto',
    grazie: 'Grazie, il tuo voto è registrato.', soloMembri: 'Per votare devi essere membro di Tuttoitalia: è gratis.', registrati: 'Registrati gratis', accedi: 'Accedi', esci: 'Esci',
    scegli: 'Scegli da 1 a 5 stelle.', errore: 'Voto non salvato, riprova.', stelle: (n: number) => (n === 1 ? '1 stella' : `${n} stelle`), su5: 'su 5', commenti: 'Cosa dicono i lettori', tu: 'tu',
    vecchi: (n: string) => `compresi ${n} dal vecchio sito`, barreNuove: 'Le stelle una per una: solo i voti sul nuovo sito.', soloVecchi: 'Dal vecchio sito ci sono solo il totale e la media.',
  },
  de: {
    titolo: 'Die Bewertung der Leser', lab: 'Bewertung der Leser', vota: 'Dieses Event bewerten', nessunoBreve: 'Noch keine Bewertung', serve: 'Dafür brauchst du das kostenlose Konto.', sotto: 'Warst du dabei oder gehst du hin? Gib deine Bewertung von 1 bis 5 Sternen.', nessuno: 'Noch keine Bewertung: die erste kann deine sein.',
    voti: (n: number) => (n === 1 ? '1 Bewertung' : `${n} Bewertungen`), tuoVoto: 'Deine Bewertung', commento: 'Ein paar Worte zum Event (freiwillig)', salva: 'Bewerten', aggiorna: 'Bewertung ändern', togli: 'Meine Bewertung entfernen',
    grazie: 'Danke, deine Bewertung ist gespeichert.', soloMembri: 'Zum Bewerten musst du Mitglied von Tuttoitalia sein: es ist kostenlos.', registrati: 'Kostenlos registrieren', accedi: 'Anmelden', esci: 'Abmelden',
    scegli: 'Wähle 1 bis 5 Sterne.', errore: 'Bewertung nicht gespeichert, bitte nochmals versuchen.', stelle: (n: number) => (n === 1 ? '1 Stern' : `${n} Sterne`), su5: 'von 5', commenti: 'Was die Leser sagen', tu: 'du',
    vecchi: (n: string) => `davon ${n} von der alten Website`, barreNuove: 'Sterne einzeln: nur die Bewertungen auf der neuen Website.', soloVecchi: 'Von der alten Website gibt es nur Anzahl und Durchschnitt.',
  },
  fr: {
    titolo: 'La note des lecteurs', lab: 'Note des lecteurs', vota: 'Noter cet événement', nessunoBreve: 'Pas encore de note', serve: 'Il faut le compte gratuit.', sotto: 'Tu y étais ou tu y vas ? Donne ta note de 1 à 5 étoiles.', nessuno: 'Pas encore de note : la première peut être la tienne.',
    voti: (n: number) => (n === 1 ? '1 note' : `${n} notes`), tuoVoto: 'Ta note', commento: 'Quelques mots sur l’événement (facultatif)', salva: 'Noter', aggiorna: 'Modifier ma note', togli: 'Retirer ma note',
    grazie: 'Merci, ta note est enregistrée.', soloMembri: 'Pour noter, tu dois être membre de Tuttoitalia : c’est gratuit.', registrati: 'S’inscrire gratuitement', accedi: 'Se connecter', esci: 'Se déconnecter',
    scegli: 'Choisis de 1 à 5 étoiles.', errore: 'Note non enregistrée, réessaie.', stelle: (n: number) => (n === 1 ? '1 étoile' : `${n} étoiles`), su5: 'sur 5', commenti: 'Ce que disent les lecteurs', tu: 'toi',
    vecchi: (n: string) => `dont ${n} de l’ancien site`, barreNuove: 'Étoiles en détail : seulement les notes sur le nouveau site.', soloVecchi: 'De l’ancien site, seuls le total et la moyenne sont connus.',
  },
  en: {
    titolo: 'Readers’ rating', lab: 'Readers’ rating', vota: 'Rate this event', nessunoBreve: 'No ratings yet', serve: 'You need the free account.', sotto: 'Were you there or are you going? Rate it from 1 to 5 stars.', nessuno: 'No ratings yet: the first one could be yours.',
    voti: (n: number) => (n === 1 ? '1 rating' : `${n} ratings`), tuoVoto: 'Your rating', commento: 'A few words about the event (optional)', salva: 'Rate', aggiorna: 'Update my rating', togli: 'Remove my rating',
    grazie: 'Thank you, your rating is saved.', soloMembri: 'You need to be a Tuttoitalia member to rate: it’s free.', registrati: 'Sign up for free', accedi: 'Sign in', esci: 'Sign out',
    scegli: 'Choose 1 to 5 stars.', errore: 'Rating not saved, please try again.', stelle: (n: number) => (n === 1 ? '1 star' : `${n} stars`), su5: 'out of 5', commenti: 'What readers say', tu: 'you',
    vecchi: (n: string) => `including ${n} from the old site`, barreNuove: 'Stars one by one: only ratings on the new site.', soloVecchi: 'From the old site only the total and the average are known.',
  },
}

type VotoLista = { id: string; nome: string | null; voto: number; commento: string | null; data: string; mio: boolean }
type Dati = { attivo: boolean; media: number | null; totale: number; nuovi?: number; storici?: { totale: number; media: number } | null; distribuzione: Record<string, number>; voti: VotoLista[]; mio: { voto: number; commento: string | null } | null }

const LOCALE: Record<Lang, string> = { it: 'it-CH', de: 'de-CH', fr: 'fr-CH', en: 'en-GB' }

function Stella({ piena, grande }: { piena: number; grande?: boolean }) {
  // piena: 0, 0.5 o 1 (mezza stella nella media)
  const d = 'M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z'
  const id = `mezza-${Math.random().toString(36).slice(2, 8)}`
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={grande ? 'w-7 h-7' : 'w-[18px] h-[18px]'}>
      {piena === 0.5 && <defs><linearGradient id={id}><stop offset="50%" stopColor="#e8a317" /><stop offset="50%" stopColor="transparent" /></linearGradient></defs>}
      <path d={d} fill={piena === 1 ? '#e8a317' : piena === 0.5 ? `url(#${id})` : 'none'} stroke={piena ? '#b97c00' : 'rgb(var(--meta))'} strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  )
}

function Stelle({ valore, grande }: { valore: number; grande?: boolean }) {
  return <span className="inline-flex gap-0.5">{[1, 2, 3, 4, 5].map(i => <Stella key={i} grande={grande} piena={valore >= i ? 1 : valore >= i - 0.5 ? 0.5 : 0} />)}</span>
}

// parte: 'laterale' = colonna del voto nel riquadro «Domande e voti» (media grande, barre, Vota),
// 'commenti' = solo i commenti dei votanti (scheda «Dai lettori»). Senza: il riquadro di prima.
export default function VotiEvento({ eventoId, lang = 'it', parte }: { eventoId: string; lang?: Lang; parte?: 'laterale' | 'commenti' }) {
  const t = TV[lang]
  const [membro, setMembro] = useState<Membro>(null)
  const [dati, setDati] = useState<Dati | null>(null)
  const [scelta, setScelta] = useState(0)
  const [sopra, setSopra] = useState(0)
  const [commento, setCommento] = useState('')
  const [stato, setStato] = useState<'' | 'invio' | 'ok' | 'err'>('')
  const [msg, setMsg] = useState('')

  useEffect(() => {
    const agg = () => setMembro(leggiMembro())
    agg()
    window.addEventListener('membro', agg); window.addEventListener('storage', agg)
    return () => { window.removeEventListener('membro', agg); window.removeEventListener('storage', agg) }
  }, [])

  const carica = useCallback(() => {
    if (eRobot()) return
    fetch(`${ADMIN}/api/pubblico/eventi/voti?evento=${encodeURIComponent(eventoId)}`, { headers: membro ? { Authorization: `Bearer ${membro.token}` } : {} })
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(senzaTrattinoDeep)
      .then((d: Dati) => {
        setDati(d)
        if (d.mio) { setScelta(d.mio.voto); setCommento(d.mio.commento || '') }
      })
      .catch(() => setDati(null))
  }, [eventoId, membro])
  useEffect(() => { carica() }, [carica])

  async function invia(metodo: 'POST' | 'DELETE') {
    if (!membro) return
    if (metodo === 'POST' && !scelta) { setStato('err'); setMsg(t.scegli); return }
    setStato('invio'); setMsg('')
    try {
      const r = await fetch(`${ADMIN}/api/pubblico/eventi/voti${metodo === 'DELETE' ? `?evento=${encodeURIComponent(eventoId)}` : ''}`, {
        method: metodo,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${membro.token}` },
        ...(metodo === 'POST' ? { body: JSON.stringify({ evento: eventoId, voto: scelta, commento }) } : {}),
      })
      if (r.status === 401) { salvaMembro(null); setMembro(null); setStato(''); return }
      const d = await r.json().catch(() => ({}))
      if (!r.ok) { setStato('err'); setMsg(d.error || t.errore); return }
      if (metodo === 'DELETE') { setScelta(0); setCommento('') }
      setStato(metodo === 'POST' ? 'ok' : ''); carica()
    } catch { setStato('err'); setMsg(t.errore) }
  }

  // tabella non ancora creata o servizio giu': il riquadro non compare
  if (!dati || !dati.attivo) return null
  const apri = (modo: 'login' | 'registra') => window.dispatchEvent(new CustomEvent('apri-accesso', { detail: { modo, motivo: { tipo: 'servizio', s: 'voto' } } }))
  const conCommento = dati.voti.filter(v => v.commento)
  const mostra = sopra || scelta

  const listaCommenti = conCommento.length > 0 && (
    <ul className="space-y-4">
      {conCommento.map(v => (
        <li key={v.id} className="border-b border-line pb-4 last:border-b-0">
          <div className="flex flex-wrap items-center gap-2">
            <Stelle valore={v.voto} />
            <span className="font-sans font-semibold text-[15px] text-ink">{v.nome || 'Membro'}{v.mio ? ` (${t.tu})` : ''}</span>
            <span className="font-sans text-[13.5px] text-meta">{new Date(v.data).toLocaleDateString(LOCALE[lang], { day: 'numeric', month: 'long', year: 'numeric' })}</span>
          </div>
          <p className="font-sans text-[15.5px] leading-7 text-corpo mt-1 whitespace-pre-line">{v.commento}</p>
        </li>
      ))}
    </ul>
  )

  if (parte === 'commenti') return listaCommenti ? (
    <div className="mt-8 first:mt-0">
      <h3 className="font-sans font-extrabold text-ink text-[17px] tracking-[-.01em] border-b border-line pb-2 mb-4">{t.commenti}</h3>
      {listaCommenti}
    </div>
  ) : null

  if (parte === 'laterale') {
    const max = Math.max(1, ...[5, 4, 3, 2, 1].map(n => dati.distribuzione?.[n] || 0))
    return (
      <div>
        <p className="font-sans font-bold text-[11px] tracking-[.14em] uppercase text-meta">{t.lab}</p>
        <div className="flex items-end gap-3 mt-1.5">
          <b className="font-sans font-black text-ink text-[52px] leading-none tracking-[-.04em]">
            {dati.totale > 0 && dati.media !== null ? dati.media.toLocaleString(LOCALE[lang], { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : '—'}
          </b>
          <div className="pb-1">
            <Stelle valore={dati.media || 0} />
            <p className="font-sans text-[12.5px] text-meta mt-0.5">{dati.totale > 0 ? t.voti(dati.totale) : t.nessunoBreve}</p>
          </div>
        </div>
        {/* dei voti del vecchio sito non ci sono le stelle una per una: le barre contano solo i voti nuovi */}
        {dati.storici && !dati.nuovi ? <p className="font-sans text-[12px] text-meta mt-4">{t.soloVecchi}</p> : (
        <div className="grid gap-1.5 mt-4" aria-hidden>
          {[5, 4, 3, 2, 1].map(n => {
            const q = dati.distribuzione?.[n] || 0
            return (
              <div key={n} className="grid grid-cols-[22px_1fr_22px] items-center gap-2 font-sans text-[12px] text-meta">
                <span>{n}★</span>
                <span className="block h-[6px] rounded-full bg-[#ece8df] dark:bg-white/10 overflow-hidden"><span className="block h-full rounded-full bg-[#d9a520]" style={{ width: `${(q / max) * 100}%` }} /></span>
                <span className="text-right">{q}</span>
              </div>
            )
          })}
        </div>
        )}
        {dati.storici && !!dati.nuovi && <p className="font-sans text-[11.5px] text-meta mt-1.5">{t.barreNuove}</p>}
        <div className="mt-5">
          {!membro ? (
            <>
              <button type="button" onClick={() => apri('registra')} className="w-full h-[44px] rounded-full bg-ink text-[rgb(var(--bg))] font-sans font-bold text-[14px] hover:bg-black dark:hover:bg-white transition-colors">★ {t.vota}</button>
              <p className="font-sans text-[12.5px] text-meta text-center mt-2">{t.serve} <button type="button" onClick={() => apri('login')} className="underline underline-offset-2 hover:text-ink">{t.accedi}</button></p>
            </>
          ) : (
            <>
              <p id="ev-voti-scelta" className="font-sans font-semibold text-[14px] text-ink">{t.tuoVoto}</p>
              <div role="radiogroup" aria-labelledby="ev-voti-scelta" className="flex gap-0.5 mt-1.5" onMouseLeave={() => setSopra(0)}>
                {[1, 2, 3, 4, 5].map(n => (
                  <button key={n} type="button" role="radio" aria-checked={scelta === n} aria-label={t.stelle(n)}
                    onClick={() => { setScelta(n); setStato('') }} onMouseEnter={() => setSopra(n)}
                    className="p-0.5 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink">
                    <Stella grande piena={mostra >= n ? 1 : 0} />
                  </button>
                ))}
              </div>
              <textarea value={commento} onChange={e => { setCommento(e.target.value); setStato('') }} rows={2} maxLength={1500} placeholder={t.commento} aria-label={t.commento}
                className="mt-2.5 w-full rounded-[12px] border border-line bg-card px-3 py-2.5 font-sans text-[16px] text-ink placeholder:text-meta focus:outline-none focus:border-ink" />
              {stato === 'err' && <p role="alert" className="font-sans text-[13px] text-primary mt-1.5">{msg}</p>}
              {stato === 'ok' && <p role="status" className="font-sans text-[13px] text-[#0a7343] dark:text-[rgb(var(--ev-verde))] mt-1.5">{t.grazie}</p>}
              {/* bianco finché non si scelgono le stelle, poi verde (Cirano, 17.11.2026) */}
              <button type="button" onClick={() => invia('POST')} disabled={stato === 'invio' || !scelta}
                className={scelta
                  ? 'mt-2.5 w-full h-[42px] rounded-full bg-ink text-[rgb(var(--bg))] font-sans font-bold text-[14px] hover:bg-black dark:hover:bg-white disabled:opacity-60'
                  : 'mt-2.5 w-full h-[42px] rounded-[12px] border border-line bg-card text-meta font-sans font-bold text-[14px] cursor-default'}>
                {dati.mio ? t.aggiorna : t.salva}
              </button>
              {dati.mio && <button type="button" onClick={() => invia('DELETE')} disabled={stato === 'invio'} className="mt-2 w-full font-sans text-[12.5px] text-meta underline underline-offset-2 hover:text-ink">{t.togli}</button>}
            </>
          )}
        </div>
      </div>
    )
  }

  return (
    <section aria-labelledby="ev-voti-titolo" className="mt-10 max-w-[760px]">
      <div className="rounded-2xl border border-line bg-page p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 id="ev-voti-titolo" className="font-cooper font-bold text-ink text-[20px] leading-7">{t.titolo}</h3>
            <p className="font-sans text-[15px] leading-6 text-corpo mt-1">{t.sotto}</p>
          </div>
          {dati.totale > 0 && dati.media !== null && (
            <div className="text-right">
              <div className="flex items-center gap-2 justify-end">
                <span className="font-cooper font-bold text-ink text-[30px] leading-none">{dati.media.toLocaleString(LOCALE[lang], { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</span>
                <Stelle valore={dati.media} />
              </div>
              <p className="font-sans text-[14px] text-corpo mt-1">{t.voti(dati.totale)}</p>
            </div>
          )}
        </div>
        {dati.totale === 0 && <p className="font-sans text-[15px] text-corpo mt-3">{t.nessuno}</p>}

        <div className="mt-5 border-t border-line pt-5">
          {!membro ? (
            <div className="rounded-xl border border-line bg-card px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <p className="font-sans text-[15px] text-corpo">{t.soloMembri}</p>
              <div className="flex gap-2 shrink-0">
                <button type="button" onClick={() => apri('registra')} className="rounded-full bg-primary text-white font-sans font-semibold text-[14px] px-5 py-2 hover:bg-primary/90">{t.registrati}</button>
                <button type="button" onClick={() => apri('login')} className="rounded-full border border-ink text-ink font-sans font-semibold text-[14px] px-5 py-2 hover:border-primary hover:text-primary">{t.accedi}</button>
              </div>
            </div>
          ) : (
            <div>
              <p id="ev-voti-scelta" className="font-sans font-semibold text-[15px] text-ink">{t.tuoVoto}</p>
              <div role="radiogroup" aria-labelledby="ev-voti-scelta" className="flex gap-1 mt-2" onMouseLeave={() => setSopra(0)}>
                {[1, 2, 3, 4, 5].map(n => (
                  <button key={n} type="button" role="radio" aria-checked={scelta === n} aria-label={t.stelle(n)}
                    onClick={() => { setScelta(n); setStato('') }} onMouseEnter={() => setSopra(n)}
                    className="p-1 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0a7343]">
                    <Stella grande piena={mostra >= n ? 1 : 0} />
                  </button>
                ))}
              </div>
              <textarea value={commento} onChange={e => { setCommento(e.target.value); setStato('') }} rows={3} maxLength={1500} placeholder={t.commento} aria-label={t.commento}
                className="mt-3 w-full rounded-xl border border-line bg-card px-3.5 py-3 font-sans text-[16px] text-ink placeholder:text-meta focus:outline-none focus:border-[#0a7343]" />
              {stato === 'err' && <p role="alert" className="font-sans text-[14px] text-primary mt-2">{msg}</p>}
              {stato === 'ok' && <p role="status" className="font-sans text-[14px] text-[#0a7343] dark:text-[rgb(var(--ev-verde))] mt-2">{t.grazie}</p>}
              <div className="flex flex-wrap items-center gap-3 mt-3">
                <button type="button" onClick={() => invia('POST')} disabled={stato === 'invio' || !scelta}
                  className={scelta
                    ? 'rounded-full bg-[#0a7343] text-white font-sans font-semibold text-[15px] px-6 py-2.5 hover:bg-[#08603a] disabled:opacity-60'
                    : 'rounded-[12px] border border-line bg-card text-meta font-sans font-semibold text-[15px] px-6 py-2.5 cursor-default'}>
                  {dati.mio ? t.aggiorna : t.salva}
                </button>
                {dati.mio && <button type="button" onClick={() => invia('DELETE')} disabled={stato === 'invio'} className="font-sans text-[14px] text-corpo underline underline-offset-2 hover:text-ink">{t.togli}</button>}
                <button type="button" onClick={() => { salvaMembro(null); setMembro(null) }} className="font-sans text-[14px] text-corpo hover:text-ink ml-auto">{t.esci}</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {conCommento.length > 0 && (
        <div className="mt-6">
          <h4 className="font-cooper font-bold text-ink text-[18px]">{t.commenti}</h4>
          <ul className="mt-3 space-y-4">
            {conCommento.map(v => (
              <li key={v.id} className="border-b border-line pb-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Stelle valore={v.voto} />
                  <span className="font-sans font-semibold text-[15px] text-ink">{v.nome || 'Membro'}{v.mio ? ` (${t.tu})` : ''}</span>
                  <span className="font-sans text-[14px] text-corpo">{new Date(v.data).toLocaleDateString(LOCALE[lang], { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                </div>
                <p className="font-sans text-[16px] leading-7 text-corpo mt-1 whitespace-pre-line">{v.commento}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
