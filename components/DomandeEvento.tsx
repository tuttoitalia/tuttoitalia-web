'use client'

import { useCallback, useEffect, useState } from 'react'
import { leggiMembro, salvaMembro, type Membro } from '@/lib/membro'
import { senzaTrattinoDeep } from '@/lib/senza-trattino.mjs'
import { T, AuthGate, Composer, CommentoRiga, type Commento } from '@/components/Commenti'

// Riquadro sotto le "Domande frequenti" della scheda evento: il lettore puo'
//  - chiederci qualcosa in privato (arriva in "Richieste dal sito" del gestionale, nessun login)
//  - pubblicare una domanda, a cui rispondono la redazione o gli altri lettori
//  - lasciare un commento
// Domande pubbliche e commenti usano il sistema commenti degli articoli (membri del sito),
// con chiave "evento:<id>#domande" e "evento:<id>": l'id dell'evento non cambia se si
// corregge il titolo o la data, lo slug si'. Si modera dalla scheda evento nel gestionale.

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'

type Modo = 'privata' | 'domanda' | 'commento'

const SCHEDE: { id: Modo; label: string; nota: string }[] = [
  { id: 'privata', label: 'Chiedi alla redazione', nota: 'La domanda arriva solo a noi e non viene pubblicata.' },
  { id: 'domanda', label: 'Pubblica una domanda', nota: 'La domanda resta visibile qui sotto: possono rispondere la redazione e gli altri lettori.' },
  { id: 'commento', label: 'Lascia un commento', nota: 'Racconta cosa ne pensi, se ci sarai o com’è andata.' },
]

export default function DomandeEvento({ eventoId, titolo, dataEvento }: { eventoId: string; titolo: string; dataEvento?: string | null }) {
  const chiaveDomande = `evento:${eventoId}#domande`
  const chiaveCommenti = `evento:${eventoId}`
  const [modo, setModo] = useState<Modo>('privata')
  const [membro, setMembro] = useState<Membro>(null)
  const [stato, setStato] = useState<'loading' | 'off' | 'on'>('loading')
  const [domande, setDomande] = useState<Commento[]>([])
  const [commenti, setCommenti] = useState<Commento[]>([])
  const [pagina, setPagina] = useState('')

  useEffect(() => {
    const agg = () => setMembro(leggiMembro())
    agg()
    setPagina(window.location.href.split('#')[0])
    window.addEventListener('membro', agg)
    window.addEventListener('storage', agg)
    return () => { window.removeEventListener('membro', agg); window.removeEventListener('storage', agg) }
  }, [])

  const leggi = (chiave: string) =>
    fetch(`${ADMIN}/api/pubblico/commenti?articolo=${encodeURIComponent(chiave)}`)
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(senzaTrattinoDeep)
      .then((d: { commenti?: Commento[] }) => (Array.isArray(d.commenti) ? d.commenti : []))

  const carica = useCallback(() => {
    Promise.all([leggi(chiaveDomande), leggi(chiaveCommenti)])
      .then(([d, c]) => { setDomande(d); setCommenti(c); setStato('on') })
      .catch(() => setStato('off'))
  }, [chiaveDomande, chiaveCommenti])

  useEffect(() => { carica() }, [carica])

  const t = T.it
  const extra = { titolo, pagina }
  const tDomanda = { ...t, scrivi: 'Scrivi la tua domanda…', invia: 'Pubblica la domanda', soloMembri: 'Per pubblicare una domanda devi essere membro di Tuttoitalia.', accedi: 'Accedi per pubblicare' }
  const tCommento = { ...t, scrivi: 'Scrivi un commento…' }
  const scheda = SCHEDE.find(s => s.id === modo)!

  return (
    <div className="mt-10 max-w-[760px]">
      <div className="rounded-2xl border border-line bg-page p-5 sm:p-6">
        <h3 className="font-cooper font-bold text-ink text-[20px] leading-7">Hai una domanda su questo evento?</h3>
        <p className="font-sans text-[15px] leading-6 text-corpo mt-1">Scrivici, oppure confrontati con gli altri lettori.</p>

        <div className="flex flex-wrap gap-2 mt-4" role="tablist" aria-label="Come vuoi scriverci">
          {SCHEDE.map(s => (
            <button key={s.id} type="button" role="tab" aria-selected={modo === s.id} onClick={() => setModo(s.id)}
              className={`font-sans text-[14px] px-4 py-1.5 rounded-full border transition-colors
                ${modo === s.id ? 'border-primary text-primary bg-primary/5' : 'border-line text-corpo hover:text-ink'}`}>
              {s.label}
            </button>
          ))}
        </div>
        <p className="font-sans text-[14px] leading-6 text-corpo mt-3">{scheda.nota}</p>

        <div className="mt-4">
          {modo === 'privata' && <DomandaPrivata titolo={titolo} dataEvento={dataEvento} membro={membro} pagina={pagina} />}

          {modo !== 'privata' && stato === 'off' && (
            <p className="font-sans text-[15px] leading-7 text-corpo">Al momento non si può pubblicare. Riprova più tardi, oppure chiedi direttamente alla redazione.</p>
          )}
          {modo !== 'privata' && stato !== 'off' && (
            membro ? (
              <Composer key={modo} slug={modo === 'domanda' ? chiaveDomande : chiaveCommenti} membro={membro}
                t={modo === 'domanda' ? tDomanda : tCommento} extra={extra}
                onNuovo={carica} onEsci={() => { salvaMembro(null); setMembro(null) }} />
            ) : (
              <AuthGate t={modo === 'domanda' ? tDomanda : tCommento} lang="it" onEntra={m => { setMembro(m); salvaMembro(m) }} />
            )
          )}
        </div>
      </div>

      {stato === 'on' && <Elenco titolo="Domande dei lettori" lista={domande} chiave={chiaveDomande} membro={membro} onCambia={carica} extra={extra} />}
      {stato === 'on' && <Elenco titolo="Commenti" lista={commenti} chiave={chiaveCommenti} membro={membro} onCambia={carica} extra={extra} />}
    </div>
  )
}

function Elenco({ titolo, lista, chiave, membro, onCambia, extra }: {
  titolo: string; lista: Commento[]; chiave: string; membro: Membro; onCambia: () => void; extra: Record<string, string>
}) {
  const radici = lista.filter(c => !c.parent_id)
  if (!radici.length) return null
  return (
    <div className="mt-8">
      <div className="flex items-baseline justify-between border-b border-line pb-2 mb-4">
        <h3 className="font-cooper font-bold text-ink text-[19px]">{titolo}</h3>
        <span className="meta-text">{radici.length}</span>
      </div>
      <div className="space-y-6">
        {radici.map(c => (
          <CommentoRiga key={c.id} c={c} figli={lista.filter(f => f.parent_id === c.id)} t={T.it}
            slug={chiave} membro={membro} onCambia={onCambia} extra={extra} />
        ))}
      </div>
    </div>
  )
}

// Domanda privata: niente login, va nel modulo pubblico del gestionale (Richieste dal sito).
function DomandaPrivata({ titolo, dataEvento, membro, pagina }: { titolo: string; dataEvento?: string | null; membro: Membro; pagina: string }) {
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [domanda, setDomanda] = useState('')
  const [hp, setHp] = useState('')
  const [invio, setInvio] = useState(false)
  const [esito, setEsito] = useState<'ok' | string | null>(null)

  useEffect(() => { if (membro?.nome) setNome(n => n || membro.nome) }, [membro])

  const emailOk = /.+@.+\..+/.test(email.trim())
  const pronto = nome.trim().length > 1 && emailOk && domanda.trim().length > 4

  async function invia() {
    if (!pronto || invio) return
    setInvio(true); setEsito(null)
    try {
      const r = await fetch(`${ADMIN}/api/pubblico/form`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipo: 'domanda_evento', lang: 'it', hp, replyTo: email.trim(), pagina,
          campi: [
            { label: 'Evento', value: titolo },
            { label: 'Data evento', value: dataEvento || '' },
            { label: 'Nome', value: nome.trim() },
            { label: 'Email', value: email.trim() },
            { label: 'Domanda', value: domanda.trim() },
          ],
        }),
      })
      const d = await r.json().catch(() => ({}))
      if (!r.ok || !d?.success) throw new Error(d?.error || 'Invio non riuscito, riprova.')
      setEsito('ok'); setDomanda('')
    } catch (e) {
      setEsito(e instanceof Error ? e.message : 'Invio non riuscito, riprova.')
    } finally { setInvio(false) }
  }

  if (esito === 'ok') {
    return (
      <div className="rounded-xl border border-line bg-card p-4">
        <p className="font-sans text-[15px] leading-6 text-ink">Grazie, abbiamo ricevuto la tua domanda.</p>
        <p className="font-sans text-[14px] leading-6 text-corpo mt-1">La legge la redazione: se possiamo aiutarti, ti scriviamo all’indirizzo che hai indicato.</p>
        <button type="button" onClick={() => setEsito(null)} className="mt-2 font-sans text-[14px] text-primary hover:underline">Fai un’altra domanda</button>
      </div>
    )
  }

  const campo = 'w-full rounded-xl border border-line bg-card px-3 py-2 font-sans text-[16px] text-ink placeholder:text-meta focus:outline-none focus:border-primary'
  return (
    <div className="space-y-3">
      <div className="grid sm:grid-cols-2 gap-3">
        <input value={nome} onChange={e => setNome(e.target.value)} placeholder="Nome e cognome" autoComplete="name" className={campo} aria-label="Nome e cognome" />
        <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" type="email" autoComplete="email" className={campo} aria-label="Email" />
      </div>
      <textarea value={domanda} onChange={e => setDomanda(e.target.value)} rows={3} placeholder="La tua domanda" className={`${campo} resize-y`} aria-label="La tua domanda" />
      {/* trappola per i bot: invisibile alle persone */}
      <input value={hp} onChange={e => setHp(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      {esito && <p className="text-[14px] text-primary">{esito}</p>}
      <div className="flex justify-end">
        <button type="button" onClick={invia} disabled={!pronto || invio}
          className="rounded-full bg-primary text-white font-sans text-[14px] px-5 py-2 disabled:opacity-50 hover:bg-primary/90 transition-colors">
          {invio ? 'Invio…' : 'Invia la domanda'}
        </button>
      </div>
    </div>
  )
}
