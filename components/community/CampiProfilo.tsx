'use client'

// Campi del profilo incontri (Cirano, 17.11.2026): luoghi con i suggerimenti mentre si scrive,
// interessi a spunta più etichette libere, conferma dell'identità con un SMS.
import { useEffect, useId, useRef, useState } from 'react'
import type { Lang } from '@/lib/i18n'
import { api } from '@/lib/community'
import { campo, btnVuoto } from './Annunci'

/** Campo di testo con i suggerimenti sotto (tastiera: frecce, Invio, Esc). */
export function CampoSuggerito<T>({ id, valore, onChange, cerca, testoDi, onScegli, maxLength, placeholder }: {
  id: string; valore: string; onChange: (v: string) => void
  cerca: (q: string, segnale: AbortSignal) => Promise<T[]>; testoDi: (s: T) => string; onScegli: (s: T) => void
  maxLength: number; placeholder?: string
}) {
  const [lista, setLista] = useState<T[]>([])
  const [aperto, setAperto] = useState(false)
  const [attivo, setAttivo] = useState(-1)
  const scritto = useRef(false)
  const listaId = useId()
  // la funzione di ricerca puo' cambiare a ogni ridisegno: si cerca solo quando cambia il testo
  const cercaRef = useRef(cerca)
  cercaRef.current = cerca

  useEffect(() => {
    if (!scritto.current) return
    const ac = new AbortController()
    const t = setTimeout(() => {
      cercaRef.current(valore, ac.signal).then(l => { setLista(l); setAttivo(-1); setAperto(l.length > 0) }).catch(() => {})
    }, 250)
    return () => { clearTimeout(t); ac.abort() }
  }, [valore])

  function scegli(s: T) { onScegli(s); setAperto(false); scritto.current = false }

  return (
    <div className="relative">
      <input id={id} value={valore} maxLength={maxLength} placeholder={placeholder} autoComplete="off" className={campo}
        role="combobox" aria-expanded={aperto} aria-controls={listaId} aria-autocomplete="list"
        onChange={e => { scritto.current = true; onChange(e.target.value) }}
        onBlur={() => setTimeout(() => setAperto(false), 150)}
        onKeyDown={e => {
          if (!aperto) return
          if (e.key === 'ArrowDown') { e.preventDefault(); setAttivo(a => Math.min(a + 1, lista.length - 1)) }
          else if (e.key === 'ArrowUp') { e.preventDefault(); setAttivo(a => Math.max(a - 1, 0)) }
          else if (e.key === 'Enter' && attivo >= 0) { e.preventDefault(); scegli(lista[attivo]) }
          else if (e.key === 'Escape') setAperto(false)
        }} />
      {aperto && (
        <ul id={listaId} role="listbox" className="absolute z-20 left-0 right-0 mt-1 rounded-xl border border-line bg-card shadow-lg overflow-hidden max-h-64 overflow-y-auto">
          {lista.map((s, n) => (
            <li key={n} role="option" aria-selected={n === attivo}>
              <button type="button" onMouseDown={e => { e.preventDefault(); scegli(s) }}
                className={`w-full text-left px-3 py-2 font-sans text-[15px] text-ink ${n === attivo ? 'bg-primary/10' : 'hover:bg-primary/5'}`}>{testoDi(s)}</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

// 20 hobby fissi: nel profilo si salvano come 'h:<chiave>' e si leggono nella lingua di chi guarda.
export const HOBBY: Record<string, Record<Lang, string>> = {
  cucina: { it: 'Cucina', de: 'Kochen', fr: 'Cuisine', en: 'Cooking' },
  viaggi: { it: 'Viaggi', de: 'Reisen', fr: 'Voyages', en: 'Travel' },
  musica: { it: 'Musica', de: 'Musik', fr: 'Musique', en: 'Music' },
  concerti: { it: 'Concerti', de: 'Konzerte', fr: 'Concerts', en: 'Concerts' },
  cinema: { it: 'Cinema', de: 'Kino', fr: 'Cinéma', en: 'Cinema' },
  teatro: { it: 'Teatro', de: 'Theater', fr: 'Théâtre', en: 'Theatre' },
  lettura: { it: 'Lettura', de: 'Lesen', fr: 'Lecture', en: 'Reading' },
  arte: { it: 'Arte e musei', de: 'Kunst und Museen', fr: 'Art et musées', en: 'Art and museums' },
  fotografia: { it: 'Fotografia', de: 'Fotografie', fr: 'Photographie', en: 'Photography' },
  ballo: { it: 'Ballo', de: 'Tanzen', fr: 'Danse', en: 'Dancing' },
  calcio: { it: 'Calcio', de: 'Fussball', fr: 'Football', en: 'Football' },
  sport: { it: 'Sport e palestra', de: 'Sport und Fitness', fr: 'Sport et fitness', en: 'Sport and fitness' },
  montagna: { it: 'Montagna ed escursioni', de: 'Berge und Wandern', fr: 'Montagne et randonnée', en: 'Mountains and hiking' },
  mare: { it: 'Mare', de: 'Meer', fr: 'Mer', en: 'Seaside' },
  vino: { it: 'Vino', de: 'Wein', fr: 'Vin', en: 'Wine' },
  moda: { it: 'Moda', de: 'Mode', fr: 'Mode', en: 'Fashion' },
  tecnologia: { it: 'Tecnologia', de: 'Technik', fr: 'Technologie', en: 'Technology' },
  giochi: { it: 'Giochi da tavolo', de: 'Brettspiele', fr: 'Jeux de société', en: 'Board games' },
  animali: { it: 'Animali', de: 'Tiere', fr: 'Animaux', en: 'Animals' },
  volontariato: { it: 'Volontariato', de: 'Freiwilligenarbeit', fr: 'Bénévolat', en: 'Volunteering' },
}

/** Etichetta leggibile di un interesse salvato ('h:cucina' -> «Cucina»; il testo libero resta com'è). */
export function nomeInteresse(x: string, lang: Lang): string {
  return x.startsWith('h:') ? HOBBY[x.slice(2)]?.[lang] || x.slice(2) : x
}

const TI: Record<Lang, { aggiungi: string; altro: string }> = {
  it: { aggiungi: 'Aggiungi', altro: 'Altri interessi' },
  de: { aggiungi: 'Hinzufügen', altro: 'Weitere Interessen' },
  fr: { aggiungi: 'Ajouter', altro: "Autres centres d'intérêt" },
  en: { aggiungi: 'Add', altro: 'Other interests' },
}
export const MAX_INTERESSI = 25

export function CampoInteressi({ lang, valori, onChange }: { lang: Lang; valori: string[]; onChange: (v: string[]) => void }) {
  const t = TI[lang] || TI.it
  const [nuovo, setNuovo] = useState('')
  const liberi = valori.filter(x => !x.startsWith('h:'))
  const commuta = (k: string) => onChange(valori.includes(k) ? valori.filter(x => x !== k) : [...valori, k].slice(0, MAX_INTERESSI))
  function aggiungi() {
    const v = nuovo.replace(/[,;]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 30)
    if (!v) return
    const giaFisso = Object.entries(HOBBY).find(([, n]) => Object.values(n).some(x => x.toLowerCase() === v.toLowerCase()))
    const voce = giaFisso ? `h:${giaFisso[0]}` : v
    if (!valori.some(x => x.toLowerCase() === voce.toLowerCase())) onChange([...valori, voce].slice(0, MAX_INTERESSI))
    setNuovo('')
  }
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {Object.entries(HOBBY).map(([k, n]) => {
          const on = valori.includes(`h:${k}`)
          return (
            <button key={k} type="button" aria-pressed={on} onClick={() => commuta(`h:${k}`)}
              className={`rounded-full border px-3 py-1.5 font-sans text-[14px] transition-colors ${on ? 'border-primary bg-primary text-white' : 'border-line text-ink hover:border-primary'}`}>
              {n[lang] || n.it}
            </button>
          )
        })}
      </div>
      <span className="meta-text block mt-4 mb-1">{t.altro}</span>
      <div className="flex gap-2">
        <input value={nuovo} maxLength={30} onChange={e => setNuovo(e.target.value)} className={campo}
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); aggiungi() } }} />
        <button type="button" onClick={aggiungi} disabled={!nuovo.trim()} className={btnVuoto}>{t.aggiungi}</button>
      </div>
      {liberi.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-3">
          {liberi.map(x => (
            <span key={x} className="inline-flex items-center gap-1 rounded-full border border-primary/40 bg-primary/10 pl-3 pr-1 py-1 font-sans text-[14px] text-ink">
              {x}
              <button type="button" onClick={() => onChange(valori.filter(y => y !== x))} aria-label={`${x} ×`} className="w-6 h-6 rounded-full flex items-center justify-center text-meta hover:text-primary">×</button>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

const TC_ID: Record<Lang, { titolo: string; bottone: string; fatto: string }> = {
  it: { titolo: 'Conferma la tua identità', bottone: 'Conferma con un SMS', fatto: 'Identità confermata con il cellulare' },
  de: { titolo: 'Bestätige deine Identität', bottone: 'Per SMS bestätigen', fatto: 'Identität per Handy bestätigt' },
  fr: { titolo: 'Confirmez votre identité', bottone: 'Confirmer par SMS', fatto: 'Identité confirmée par portable' },
  en: { titolo: 'Confirm your identity', bottone: 'Confirm by SMS', fatto: 'Identity confirmed by mobile' },
}

/** Riquadro «Conferma la tua identità»: apre la finestra SMS (components/VerificaTelefono.tsx). */
export function ConfermaIdentita({ lang }: { lang: Lang }) {
  const t = TC_ID[lang] || TC_ID.it
  const [stato, setStato] = useState<{ richiesta: boolean; verificato: boolean; telefono: string | null } | null>(null)
  const leggi = () => api('telefono').then(r => { if (r.ok) setStato(r.dati) }).catch(() => {})
  useEffect(() => { leggi() }, [])
  if (!stato?.richiesta) return null
  return (
    <div className="rounded-xl border border-line p-4">
      <span className="meta-text block mb-2">{t.titolo}</span>
      {stato.verificato
        ? <p className="font-sans text-[15px] text-green-700 dark:text-[rgb(var(--ev-verde-testo))] font-semibold">{t.fatto} {stato.telefono}</p>
        : <button type="button" className={btnVuoto}
            onClick={() => window.dispatchEvent(new CustomEvent('verifica-telefono', { detail: { esito: (ok: boolean) => { if (ok) leggi() } } }))}>
            {t.bottone}
          </button>}
    </div>
  )
}
