'use client'

// Campo da scrivere al posto delle tendine lunghe (Cirano, 07.12.2026: ogni tendina con piu' di 8 voci,
// come nel gestionale). Scrivendo «Ti» propone e completa «Ticino»; frecce, Invio ed Esc per scegliere.
// Entrando nel campo l'elenco si apre intero (scorre), poi si restringe mentre si scrive.
// Campo vuoto = nessuna scelta (nei filtri: tutti). obbligatorio: mentre si scrive resta la voce di prima,
// uscendo senza una voce valida torna il suo nome.
// Tendina: per gli elenchi che arrivano dai dati. Fino a 8 voci resta la tendina normale, oltre diventa CampoScelta.
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type InputHTMLAttributes } from 'react'

export type VoceScelta = { id: string; nome: string; sotto?: string | null }

const norm = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim()

type Altri = Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'placeholder' | 'className' | 'type'> & { [k: `data-${string}`]: string | undefined }

type Props = {
  voci: VoceScelta[]
  valore: string
  onScegli: (id: string) => void
  placeholder?: string
  className?: string
  /** classi del contenitore (es. flex-1 min-w-0 quando sta in una riga flex) */
  contenitore?: string
  ariaLabel?: string
  obbligatorio?: boolean
} & Altri

export function Tendina(props: Props) {
  const { voci, valore, onScegli, placeholder, className, contenitore, ariaLabel, obbligatorio, ...altri } = props
  if (voci.length > 8) return <CampoScelta {...props} />
  return (
    <select {...(altri as Record<string, unknown>)} value={valore} onChange={e => onScegli(e.target.value)} className={className}
      aria-label={ariaLabel ?? altri['aria-label']}>
      {!obbligatorio && <option value="">{placeholder ?? ''}</option>}
      {voci.map(v => <option key={v.id} value={v.id}>{v.sotto ? `${v.nome} · ${v.sotto}` : v.nome}</option>)}
    </select>
  )
}

export default function CampoScelta({ voci, valore, onScegli, placeholder, className = '', contenitore = '', ariaLabel, obbligatorio, disabled, ...altri }: Props) {
  const nomeDi = (v: string) => voci.find(x => x.id === v)?.nome ?? ''
  const [testo, setTesto] = useState(() => nomeDi(valore))
  const [visto, setVisto] = useState(valore)
  if (valore !== visto) { setVisto(valore); setTesto(nomeDi(valore)) }
  // elenco arrivato dopo il valore: il nome compare appena c'e'
  const nomeOra = nomeDi(valore)
  const [nomePrima, setNomePrima] = useState(nomeOra)
  if (nomeOra !== nomePrima) { setNomePrima(nomeOra); if (valore === visto && (!testo || testo === nomePrima)) setTesto(nomeOra) }

  const [aperto, setAperto] = useState(false)
  const [cerca, setCerca] = useState('')
  const [attivo, setAttivo] = useState(0)
  const ref = useRef<HTMLInputElement>(null)
  const lista = useRef<HTMLUListElement>(null)
  const listaId = useId()
  const selezione = useRef<[number, number] | null>(null)
  const ultimo = useRef({ valore, voci })
  useEffect(() => { ultimo.current = { valore, voci } })
  useLayoutEffect(() => {
    if (selezione.current && ref.current) { ref.current.setSelectionRange(...selezione.current); selezione.current = null }
  })

  const filtra = (q: string) => {
    const n = norm(q)
    if (!n) return voci
    return voci.filter(v => norm(v.nome).includes(n))
      .sort((a, b) => (norm(a.nome).startsWith(n) ? 0 : 1) - (norm(b.nome).startsWith(n) ? 0 : 1))
  }
  const trovate = useMemo(() => (aperto ? filtra(cerca) : []), [aperto, cerca, voci]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    lista.current?.querySelector<HTMLElement>(`[data-i="${attivo}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [attivo])

  const scegli = (v: VoceScelta) => {
    ultimo.current = { ...ultimo.current, valore: v.id }
    setTesto(v.nome); setVisto(v.id); setAperto(false); setCerca('')
    if (v.id !== valore) onScegli(v.id)
  }

  return (
    <div className={`relative ${contenitore}`}>
      <input {...altri} ref={ref} type="text" value={testo} placeholder={placeholder} aria-label={ariaLabel ?? altri['aria-label'] ?? placeholder}
        disabled={disabled} className={className}
        autoComplete="off" role="combobox" aria-expanded={aperto} aria-controls={listaId} aria-autocomplete="list"
        aria-activedescendant={aperto && trovate[attivo] ? `${listaId}-${attivo}` : undefined}
        onFocus={() => { setCerca(''); setAperto(true); setAttivo(Math.max(0, voci.findIndex(v => v.id === valore))) }}
        onBlur={() => setTimeout(() => {
          setAperto(false)
          if (!obbligatorio) return
          setTesto(t => {
            const { valore: v, voci: vv } = ultimo.current
            return vv.find(x => x.id === v && norm(x.nome) === norm(t)) ? t : (vv.find(x => x.id === v)?.nome ?? '')
          })
        }, 150)}
        onChange={e => {
          const t = e.target.value
          const cancella = (e.nativeEvent as InputEvent).inputType?.startsWith('delete')
          setCerca(t); setAperto(true); setAttivo(0)
          let pieno = t
          if (!cancella && norm(t)) {
            const primo = filtra(t)[0]?.nome
            if (primo && primo.length > t.length && norm(primo).startsWith(norm(t))) {
              pieno = t + primo.slice(t.length)
              selezione.current = [t.length, pieno.length]
            }
          }
          setTesto(pieno)
          const v = norm(pieno) ? voci.find(x => norm(x.nome) === norm(pieno)) : undefined
          if (obbligatorio && !v) return
          const nuovo = v?.id ?? ''
          ultimo.current = { ...ultimo.current, valore: nuovo }
          setVisto(nuovo)
          if (nuovo !== valore) onScegli(nuovo)
        }}
        onKeyDown={e => {
          if (e.key === 'ArrowDown') { e.preventDefault(); if (!aperto) setAperto(true); setAttivo(a => Math.min(a + 1, trovate.length - 1)) }
          else if (e.key === 'ArrowUp') { e.preventDefault(); setAttivo(a => Math.max(a - 1, 0)) }
          else if (e.key === 'Enter' && aperto && trovate[attivo]) { e.preventDefault(); scegli(trovate[attivo]) }
          else if (e.key === 'Escape') setAperto(false)
        }} />
      {aperto && trovate.length > 0 && (
        <ul ref={lista} id={listaId} role="listbox"
          className="absolute left-0 right-0 z-40 mt-1 max-h-72 min-w-[220px] overflow-auto rounded-xl border border-line bg-card p-1 text-left shadow-lg">
          {trovate.map((v, i) => (
            <li key={v.id} id={`${listaId}-${i}`} data-i={i} role="option" aria-selected={i === attivo}
              onMouseDown={e => { e.preventDefault(); scegli(v) }} onMouseEnter={() => setAttivo(i)}
              className={`cursor-pointer rounded-lg px-3 py-2 font-sans text-[15px] leading-5 text-ink ${i === attivo ? 'bg-line/60' : ''}`}>
              {v.nome}
              {v.sotto && <span className="block text-[13px] leading-4 text-ink/70">{v.sotto}</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
