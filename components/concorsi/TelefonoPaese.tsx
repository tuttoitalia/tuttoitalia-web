'use client'

// Telefono del modulo concorsi (Cirano, 23.10.2026): a destra della Nazione, con il prefisso
// automatico del paese scelto (+41 per la Svizzera) e il numero guidato. In Svizzera il campo
// si compila da solo nel formato (0)7x xxx xx xx: si scrivono solo le cifre, lo 0 iniziale e gli
// spazi li mette il campo, e il valore salvato e' "+41 79 123 45 67". Con la spunta «Ho un numero
// di un altro paese» il numero si scrive libero, come prima.

import { useEffect, useState } from 'react'
import type { TestiForm } from './testi'

const PREFISSI: Record<string, string> = {
  Svizzera: '+41', Liechtenstein: '+423', Italia: '+39', Germania: '+49', Francia: '+33', Austria: '+43',
}

/** Cifre svizzere dopo lo 0 (max 9), raggruppate 2 3 2 2: "79 123 45 67" */
function formatoCH(cifre: string): string {
  const d = cifre.replace(/\D/g, '').replace(/^0+/, '').slice(0, 9)
  return [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(' ')
}
/** Altri paesi col prefisso: solo cifre e spazi, max 14 cifre */
function formatoLibero(s: string): string {
  return s.replace(/[^\d ]/g, '').replace(/\s+/g, ' ').replace(/^0+/, '').slice(0, 18)
}

/** Dal numero salvato al numero nazionale per il prefisso dato (null se non combacia). */
function nazionale(valore: string, prefisso: string): string | null {
  const v = valore.trim()
  if (!v) return ''
  const p = prefisso.replace('+', '')
  const m = v.replace(/\s+/g, ' ').match(new RegExp(`^(?:\\+|00)${p}\\s?(?:\\(0\\))?\\s?(.*)$`))
  if (m) return m[1]
  // numero svizzero scritto all'italiana-svizzera: 079 123 45 67
  if (prefisso === '+41' && /^0[1-9]/.test(v.replace(/\s/g, ''))) return v
  return null
}

export function telefonoSvizzeroValido(valore: string): boolean {
  const m = valore.match(/^\+41 (.*)$/)
  if (!m) return true
  const d = m[1].replace(/\D/g, '')
  return d.length === 9 && /^[1-9]/.test(d)
}

type Props = {
  id: string
  nazione: string
  valore: string
  onChange: (v: string) => void
  errore?: string
  T: TestiForm
}

export default function TelefonoPaese({ id, nazione, valore, onChange, errore, T }: Props) {
  const prefisso = PREFISSI[nazione] || ''
  const [estero, setEstero] = useState(() => !prefisso || nazionale(valore, prefisso) === null)
  const ch = prefisso === '+41' && !estero

  // Cambiando nazione il numero nazionale resta e prende il prefisso nuovo
  useEffect(() => {
    if (!prefisso) { setEstero(true); return }
    if (estero) return
    const naz = nazionale(valore, prefisso)
    if (naz === null) {
      const vecchio = valore.replace(/^\+\d{1,3}\s?/, '')
      onChange(vecchio ? `${prefisso} ${prefisso === '+41' ? formatoCH(vecchio) : formatoLibero(vecchio)}` : '')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefisso])

  const naz = !estero && prefisso ? (nazionale(valore, prefisso) ?? '') : ''
  const mostrato = ch ? formatoCH(naz) : formatoLibero(naz)
  const scrivi = (testo: string) => {
    const n = ch ? formatoCH(testo) : formatoLibero(testo)
    onChange(n ? `${prefisso} ${n}` : '')
  }
  const errId = `${id}-e`, aiutoId = `${id}-a`
  const descr = [errore ? errId : '', ch ? aiutoId : ''].filter(Boolean).join(' ') || undefined

  return (
    <div>
      <label htmlFor={id} className="conc-label">{T.telefono}<span aria-hidden="true"> *</span></label>
      {!estero && prefisso ? (
        <div className="mt-1 flex gap-2">
          <span className="conc-campo !w-auto flex-none inline-flex items-center justify-center font-semibold" aria-label={`${T.prefisso} ${prefisso}`}>{prefisso}</span>
          <div className="conc-campo !p-0 flex-1 min-w-0 flex items-center overflow-hidden">
            {ch && <span aria-hidden="true" className="pl-3 pr-1 text-meta select-none">(0)</span>}
            <input id={id} name="telefono" data-campo="telefono" type="tel" inputMode="numeric" autoComplete="tel-national"
              value={mostrato} onChange={e => scrivi(e.target.value)} placeholder={ch ? '7x xxx xx xx' : ''}
              className={`w-full min-w-0 bg-transparent outline-none py-[9px] ${ch ? 'pr-3' : 'px-3'}`}
              style={{ font: 'inherit', color: 'inherit', border: 0 }}
              aria-required="true" aria-invalid={errore ? true : undefined} aria-describedby={descr} />
          </div>
        </div>
      ) : (
        <input id={id} name="telefono" data-campo="telefono" type="tel" inputMode="tel" autoComplete="tel" maxLength={24}
          value={valore} onChange={e => onChange(e.target.value)} className="conc-campo mt-1"
          aria-required="true" aria-invalid={errore ? true : undefined} aria-describedby={errore ? errId : undefined} />
      )}
      {ch && <p id={aiutoId} className="conc-aiuto">{T.telAiutoCH}</p>}
      {prefisso && (
        <label className="mt-2 inline-flex items-center gap-2 font-sans text-[14px] text-corpo cursor-pointer min-h-[32px]">
          <input type="checkbox" checked={estero} className="w-4 h-4 accent-[rgb(var(--primary))]"
            onChange={e => {
              const on = e.target.checked
              setEstero(on)
              if (!on) onChange(nazionale(valore, prefisso) !== null ? valore : '')
            }} />
          {T.telEstero}
        </label>
      )}
      {errore && <p id={errId} className="conc-err">{errore}</p>}
    </div>
  )
}
