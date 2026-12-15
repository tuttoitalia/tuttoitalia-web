'use client'

import { useEffect, useState } from 'react'
import type { Meta, Stagione } from '@/lib/turismo-guida'
import st from './turismo.module.css'

// Guida «Dove andare in Italia» della rubrica Turismo (proposta B «Atlante» scelta da Cirano, 15.12.2026):
// a destra la cartina grande con le citta' della stagione, a sinistra la scheda della meta scelta.
const STAGIONI: Stagione[] = ['primavera', 'estate', 'autunno', 'inverno']
const VIEWBOX = '140 30 730 860'

type Testi = { dove: string; stagioni: Record<Stagione, string>; tavola: string; sito: string; prima: string; dopo: string; cartina: string; scegli: string }

function stagioneDi(d: Date): Stagione {
  const m = d.getMonth()
  return m <= 1 || m === 11 ? 'inverno' : m <= 4 ? 'primavera' : m <= 7 ? 'estate' : 'autunno'
}
/** La prima meta della stagione non ancora passata (in dicembre gennaio e febbraio vengono dopo). */
function primaInArrivo(mete: Meta[], d: Date): number {
  const ordine = (m: number, g: number) => (m < 3 && d.getMonth() === 11 ? m + 12 : m) * 100 + g
  const oggi = ordine(d.getMonth() + 1, d.getDate())
  const i = mete.findIndex(x => { const [m, g] = x.fine.split('-').map(Number); return ordine(m, g) >= oggi })
  return i < 0 ? 0 : i
}

export default function TurismoGuida({ guida, testi }: { guida: Record<Stagione, Meta[]>; testi: Testi }) {
  const [stagione, setStagione] = useState<Stagione>('inverno')
  const [i, setI] = useState(0)
  const [regioni, setRegioni] = useState<{ id: string; d: string }[]>([])

  // la pagina e' statica: stagione e meta del giorno si scelgono nel browser
  useEffect(() => {
    const oggi = new Date()
    const s = stagioneDi(oggi)
    setStagione(s)
    setI(primaInArrivo(guida[s], oggi))
  }, [guida])

  useEffect(() => {
    let vivo = true
    fetch('/italia-regioni.svg').then(r => r.text()).then(t => {
      if (!vivo) return
      const doc = new DOMParser().parseFromString(t, 'text/html')
      setRegioni([...doc.querySelectorAll('path[data-region]')].map(p => ({ id: p.getAttribute('data-region')!, d: p.getAttribute('d')! })))
    }).catch(() => {})
    return () => { vivo = false }
  }, [])

  const mete = guida[stagione]
  const m = mete[i] || mete[0]
  const vai = (passo: number) => setI((i + passo + mete.length) % mete.length)

  return (
    <section className={st.atlante}>
      <div className={`container-tt ${st.griglia}`}>
        <div className={st.sinistra}>
          <h2 className={st.titolone}>{testi.dove}</h2>
          <div className={st.stagioni} role="group" aria-label={testi.scegli}>
            {STAGIONI.map(s => (
              <button key={s} type="button" aria-pressed={s === stagione} onClick={() => { setStagione(s); setI(0) }}>{testi.stagioni[s]}</button>
            ))}
          </div>
          <article className={st.scheda} aria-live="polite">
            <div key={`${stagione}-${i}`} className={st.entra}>
              <p className={st.citta}>{m.citta}, {m.regioneNome}</p>
              <h3>{m.titolo}</h3>
              <p className={st.quando}>{m.quando}</p>
              <p>{m.cosa}</p>
              <div className={st.tavola}><b>{testi.tavola}</b><p>{m.tavola}</p></div>
              {m.sito && <a className={st.sito} href={m.sito} target="_blank" rel="noopener noreferrer">{testi.sito}</a>}
            </div>
            <div className={st.passi}>
              <button type="button" onClick={() => vai(-1)}>{testi.prima}</button>
              <button type="button" onClick={() => vai(1)}>{testi.dopo}</button>
            </div>
          </article>
        </div>
        <div className={st.cartina} role="group" aria-label={testi.cartina}>
          <svg viewBox={VIEWBOX} aria-hidden="true">
            {regioni.map(r => {
              const k = mete.findIndex(x => x.regione === r.id)
              return <path key={r.id} d={r.d} className={r.id === m.regione ? st.attiva : k >= 0 ? st.diStagione : undefined} onClick={k >= 0 ? () => setI(k) : undefined} />
            })}
          </svg>
          {mete.map((x, k) => (
            <button key={x.citta} type="button" aria-pressed={k === i} onClick={() => setI(k)}
              className={`${st.punto} ${x.lato === 'l' ? st.aSinistra : ''}`} style={{ left: `${x.x}%`, top: `${x.y}%` }}>
              <i /><span>{x.citta}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
