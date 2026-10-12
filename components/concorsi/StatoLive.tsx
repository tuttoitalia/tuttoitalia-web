'use client'

// Stato "vero" di un concorso, chiesto a chi apre la pagina. Le pagine dei concorsi sono statiche: badge
// "Iscrizioni aperte", pulsante "Partecipa" e riquadro nella scheda evento fotografano il momento del build.
// Se nel frattempo il concorso viene chiuso o estratto dal gestionale (o passa la data di chiusura) restano
// vecchi fino alla ricostruzione del sito. Qui si correggono con lo stesso stato che usa il modulo di
// iscrizione: GET /api/pubblico/concorsi/stato, senza token perche' serve solo lo stato.
//
// Prudente per costruzione: finche' la risposta non arriva, o se non arriva mai (rete, tabelle non ancora
// create, origine non ammessa dal CORS del gestionale), si vede quello che dice il build. Mai un errore a
// schermo e mai un riquadro vuoto: al peggio la pagina resta com'era prima di questo controllo.
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import type { FaseConcorso } from '@/lib/concorsi'
import type { StatoIscrizione } from './tipi'

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'
const STATI_VALIDI: string[] = ['aperto', 'non_ancora', 'chiuso', 'estratto', 'inesistente']
const VALIDITA_MS = 60_000

// Una richiesta sola per concorso: badge, pulsante e istruzioni di una pagina la condividono. Dopo un minuto si
// richiede (chi resta su un sito che naviga senza ricaricare non vede uno stato vecchio); un fallimento non si tiene.
const richieste = new Map<string, { quando: number; risposta: Promise<StatoIscrizione | null> }>()

function chiediStato(slug: string): Promise<StatoIscrizione | null> {
  const nota = richieste.get(slug)
  if (nota && Date.now() - nota.quando < VALIDITA_MS) return nota.risposta
  const c = new AbortController()
  const timer = setTimeout(() => c.abort(), 10000)
  const risposta = fetch(`${ADMIN}/api/pubblico/concorsi/stato?slug=${encodeURIComponent(slug)}`, { signal: c.signal, cache: 'no-store' })
    .then(r => r.json() as Promise<{ stato?: unknown } | null>)
    .then(d => (d && typeof d.stato === 'string' && STATI_VALIDI.includes(d.stato) ? d.stato as StatoIscrizione : null))
    .catch(() => null)
    .finally(() => clearTimeout(timer))
  richieste.set(slug, { quando: Date.now(), risposta })
  void risposta.then(s => { if (!s && richieste.get(slug)?.risposta === risposta) richieste.delete(slug) })
  return risposta
}

/** Stato dato dal gestionale, oppure null finche' non si sa (o se non si riesce a saperlo). */
export function useStatoLive(slug: string): StatoIscrizione | null {
  const [stato, setStato] = useState<StatoIscrizione | null>(null)
  useEffect(() => {
    let attivo = true
    chiediStato(slug).then(s => { if (attivo) setStato(s) })
    return () => { attivo = false }
  }, [slug])
  return stato
}

/**
 * La fase da mostrare: quella del build finche' lo stato live non si sa, poi quella del gestionale.
 * "inesistente" = il concorso e' stato tolto dalla pubblicazione dopo il build: se la pagina lo dava per in corso, ora e' chiuso.
 */
export function faseEffettiva(build: FaseConcorso, live: StatoIscrizione | null): FaseConcorso {
  if (!live) return build
  if (live === 'inesistente') return build === 'aperto' || build === 'non_ancora' ? 'chiuso' : build
  return live
}

/**
 * Il contrario di SoloSeInCorso, per un contenuto che il build ha scritto anche se il concorso era CHIUSO a mano (stato «chiuso» nel
 * gestionale): resta nascosto, e compare solo se il gestionale dice che nel frattempo si e' riaperto («Riapri le iscrizioni» non
 * ricostruisce il sito). Con `attivo` falso (il concorso e' aperto o in apertura al build) mostra sempre i contenuti, come se non ci fosse.
 */
export function SoloSeRiaperto({ slug, attivo, children }: { slug: string; attivo: boolean; children: ReactNode }) {
  const live = useStatoLive(slug)
  if (!attivo) return <>{children}</>
  return live === 'aperto' || live === 'non_ancora' ? <>{children}</> : null
}

/**
 * Mostra i contenuti (gia' scritti nella pagina statica, quindi visibili anche per chi non ha JavaScript) solo
 * finche' il concorso e' in corso. Quando il gestionale dice che e' chiuso, estratto o tolto, spariscono. Se il
 * gestionale non risponde decide l'orologio di chi legge rispetto alla chiusura (data_fine, altrimenti estrazione).
 */
export default function SoloSeInCorso({ slug, chiusura = null, children }: { slug: string; chiusura?: string | null; children: ReactNode }) {
  const live = useStatoLive(slug)
  const [oraPassata, setOraPassata] = useState(false)
  useEffect(() => { setOraPassata(!!chiusura && Date.parse(chiusura) <= Date.now()) }, [chiusura])
  const finito = live ? live !== 'aperto' && live !== 'non_ancora' : oraPassata
  return finito ? null : <>{children}</>
}
