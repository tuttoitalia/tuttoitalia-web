'use client'

import { useState, useRef, useEffect } from 'react'
import Link from '@/components/Link'
import { CHAT, type Lang } from '@/lib/i18n'
import { senzaTrattinoDeep } from '@/lib/senza-trattino.mjs'

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'

type Source = { n: number; title: string; url: string; cat: string; lang: string; cited: boolean }
type Turn = { q: string; answer: string; sources: Source[] }

// Render markdown-leggero (## titoli, **grassetto**, liste, paragrafi) con i
// riferimenti [n] trasformati in badge cliccabili verso la fonte.
function renderRisposta(testo: string, sources: Source[]): React.ReactNode {
  const urlDi = (n: number) => sources.find(s => s.n === n)?.url
  const inline = (s: string, keyBase: string): React.ReactNode[] => {
    const nodes: React.ReactNode[] = []
    // split su **grassetto** e [n]
    const re = /(\*\*[^*]+\*\*|\[\d+\])/g
    let last = 0, m: RegExpExecArray | null, i = 0
    while ((m = re.exec(s))) {
      if (m.index > last) nodes.push(s.slice(last, m.index))
      const tok = m[0]
      if (tok.startsWith('**')) {
        nodes.push(<strong key={`${keyBase}-b${i++}`}>{tok.slice(2, -2)}</strong>)
      } else {
        const n = Number(tok.slice(1, -1))
        const href = urlDi(n)
        nodes.push(href
          ? <a key={`${keyBase}-c${i++}`} href={href} target="_blank" rel="noreferrer"
              className="inline-flex items-center justify-center align-super text-[10px] font-bold min-w-[16px] h-[16px] px-1 mx-0.5 rounded bg-primary/10 text-primary hover:bg-primary hover:text-white transition">{n}</a>
          : <span key={`${keyBase}-c${i++}`}>{tok}</span>)
      }
      last = m.index + tok.length
    }
    if (last < s.length) nodes.push(s.slice(last))
    return nodes
  }

  const blocks: React.ReactNode[] = []
  const righe = testo.split('\n')
  let lista: string[] = []
  const flushLista = (k: string) => {
    if (!lista.length) return
    blocks.push(
      <ul key={k} className="list-disc pl-5 my-2 space-y-1">
        {lista.map((li, j) => <li key={j} className="text-[15px] leading-relaxed">{inline(li, `${k}-${j}`)}</li>)}
      </ul>
    )
    lista = []
  }
  righe.forEach((r, idx) => {
    const t = r.trim()
    if (/^#{1,4}\s/.test(t)) {
      flushLista(`ul${idx}`)
      blocks.push(<h3 key={idx} className="font-cooper font-bold text-ink text-[17px] mt-4 mb-1">{inline(t.replace(/^#{1,4}\s/, ''), `h${idx}`)}</h3>)
    } else if (/^[-*]\s/.test(t)) {
      lista.push(t.replace(/^[-*]\s/, ''))
    } else if (t === '') {
      flushLista(`ul${idx}`)
    } else {
      flushLista(`ul${idx}`)
      blocks.push(<p key={idx} className="text-[15px] leading-relaxed my-2">{inline(t, `p${idx}`)}</p>)
    }
  })
  flushLista('ul-end')
  return blocks
}

// Blocco fonti "Per approfondire" sotto una risposta.
function Fonti({ sources, label }: { sources: Source[]; label: string }) {
  const citate = sources.filter(s => s.cited)
  const daMostrare = citate.length ? citate : sources.slice(0, 4)
  if (daMostrare.length === 0) return null
  return (
    <div className="mt-5 pt-4 border-t border-line">
      <h4 className="font-cooper font-bold text-[13px] uppercase tracking-wide text-adlabel mb-2">{label}</h4>
      <ul className="space-y-1.5">
        {daMostrare.map(s => (
          <li key={s.n} className="flex gap-2 items-baseline">
            <span className="text-[11px] font-bold text-primary min-w-[16px]">{s.n}</span>
            <Link href={s.url.replace('https://www.tuttoitalia.ch', '')} className="text-[14px] text-ink hover:text-primary leading-snug">
              {s.title} <span className="text-gray-400 text-[12px]">· {s.cat}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function ChiediChat({ lang = 'it', onActiveChange }: { lang?: Lang; onActiveChange?: (active: boolean) => void }) {
  const t = CHAT[lang]
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [turns, setTurns] = useState<Turn[]>([])
  const [pending, setPending] = useState('')   // domanda in attesa di risposta
  const endRef = useRef<HTMLDivElement>(null)

  // Una conversazione è "attiva" appena c'è una domanda (in corso o già data):
  // il genitore usa questo per passare la chat a tutta pagina.
  const active = turns.length > 0 || loading || !!pending
  useEffect(() => { onActiveChange?.(active) }, [active, onActiveChange])

  // Scorre in fondo all'arrivo di una nuova risposta o domanda in corso.
  useEffect(() => { if (active) endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [turns.length, loading, active])

  async function chiedi(domanda: string) {
    const dom = domanda.trim()
    if (dom.length < 3 || loading) return
    setLoading(true); setError(''); setPending(dom); setQ('')
    try {
      const r = await fetch(`${ADMIN}/api/pubblico/chat`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: dom, lang }),
      })
      const d = senzaTrattinoDeep(await r.json()) // niente trattino lungo nelle risposte
      if (!r.ok) { setError(d?.error || 'Errore'); return }
      setTurns(prev => [...prev, { q: dom, answer: d.answer || '', sources: d.sources || [] }])
      setPending('')
    } catch {
      setError('Connessione non riuscita. Riprova.')
    } finally { setLoading(false) }
  }

  function nuova() {
    setTurns([]); setPending(''); setError(''); setQ('')
  }

  // Il box di scrittura: in cima nello stato iniziale, in fondo quando si dialoga.
  const composer = (
    <form onSubmit={e => { e.preventDefault(); chiedi(q) }} className="border border-line rounded-2xl bg-card shadow-sm p-3">
      <textarea
        value={q} onChange={e => setQ(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); chiedi(q) } }}
        rows={2} maxLength={500} placeholder={t.placeholder}
        className="w-full resize-none outline-none text-[15px] text-ink placeholder:text-gray-400 px-2 py-1 bg-transparent" />
      <div className="flex justify-end mt-1">
        <button type="submit" disabled={loading || q.trim().length < 3}
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary text-white text-sm font-cooper font-semibold px-5 py-2 hover:bg-primary/90 disabled:opacity-40 transition">
          {t.invia}
        </button>
      </div>
    </form>
  )

  return (
    <div className={active ? 'w-full' : 'max-w-2xl mx-auto w-full'}>
      {/* Stato iniziale: box in cima + esempi */}
      {!active && (
        <>
          {composer}
          {!error && (
            <div className="mt-5">
              <div className="grid sm:grid-cols-3 gap-2">
                {t.esempi.map((es, i) => (
                  <button key={i} onClick={() => chiedi(es)}
                    className="text-left text-[13px] text-ink border border-line rounded-xl px-3 py-2.5 hover:border-primary hover:bg-primary/5 transition leading-snug">
                    {es} <span className="text-primary">↗</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Conversazione: filo di domande e risposte */}
      {active && (
        <div className="space-y-6">
          {turns.map((turn, i) => (
            <div key={i} className="space-y-2">
              <div className="text-right">
                <span className="inline-block bg-gray-100 dark:bg-line rounded-2xl px-4 py-2 text-[15px] text-ink text-left max-w-[85%]">{turn.q}</span>
              </div>
              <div className="border border-line rounded-2xl bg-card p-5">
                <div className="text-ink">{renderRisposta(turn.answer, turn.sources)}</div>
                <Fonti sources={turn.sources} label={t.approfondire} />
              </div>
            </div>
          ))}

          {/* Domanda in corso + stato */}
          {pending && (
            <div className="text-right">
              <span className="inline-block bg-gray-100 dark:bg-line rounded-2xl px-4 py-2 text-[15px] text-ink text-left max-w-[85%]">{pending}</span>
            </div>
          )}
          {loading && <p className="text-sm text-gray-500 dark:text-meta animate-pulse">{t.pensando}</p>}
          {error && <p className="text-sm text-primary bg-primary/5 border border-primary/20 rounded-xl px-3 py-2">{error}</p>}

          {/* Box per continuare a dialogare, in fondo */}
          <div ref={endRef} className="pt-1">{composer}</div>

          <div className="flex justify-end">
            <button onClick={nuova} className="text-sm text-primary font-semibold hover:underline">+ {t.nuova}</button>
          </div>
        </div>
      )}

      <p className="mt-5 text-[11px] text-gray-400 leading-relaxed">{t.disclaimer}</p>
    </div>
  )
}
