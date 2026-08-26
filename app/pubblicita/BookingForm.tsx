'use client'

import { useState } from 'react'

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'

const FORMATI = [
  'Banner Background',
  'Banner Big',
  'Banner Right / Left',
  'Articolo redazionale',
  'Newsletter dedicata',
  'Social media',
  'Media partnership',
  'Esclusiva di rubrica',
]

export default function BookingForm() {
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)
  const [errore, setErrore] = useState(false)

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const email = String(f.get('email') || '')
    const campi = [
      { label: 'Nome / Azienda', value: String(f.get('nome') || '') },
      { label: 'Email', value: email },
      { label: 'Agenzia', value: String(f.get('agenzia') || '') },
      { label: 'Formato', value: String(f.get('formato') || '') },
      { label: 'Dal', value: String(f.get('dal') || '') },
      { label: 'Budget indicativo (CHF)', value: String(f.get('budget') || '') },
      { label: 'Messaggio', value: String(f.get('msg') || '') },
    ]
    setSending(true); setErrore(false)
    try {
      const r = await fetch(`${ADMIN}/api/pubblico/form`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tipo: 'pubblicita', lang: 'it', replyTo: email, pagina: 'Pubblicità', campi }),
      })
      if (!r.ok) throw new Error()
      setSent(true)
    } catch {
      setErrore(true)
    } finally {
      setSending(false)
    }
  }

  if (sent) {
    return (
      <div className="book-done">
        <b>Grazie, richiesta inviata.</b>
        <p>Ti risponderemo al più presto. Per qualsiasi cosa: <a href="mailto:pubblicita@tuttoitalia.ch">pubblicita@tuttoitalia.ch</a>.</p>
      </div>
    )
  }

  return (
    <form onSubmit={submit}>
      <div className="fld--row">
        <div className="fld">
          <label htmlFor="b-nome">Nome / Azienda</label>
          <input id="b-nome" name="nome" type="text" placeholder="Es. Rossi Media GmbH" required />
        </div>
        <div className="fld">
          <label htmlFor="b-email">Email</label>
          <input id="b-email" name="email" type="email" placeholder="commerciale@azienda.ch" required />
        </div>
      </div>
      <div className="fld--row">
        <div className="fld">
          <label htmlFor="b-agenzia">Sei un&apos;agenzia?</label>
          <select id="b-agenzia" name="agenzia" defaultValue="No, inserzionista diretto">
            <option>No, inserzionista diretto</option>
            <option>Sì, agenzia (tariffe riservate)</option>
          </select>
        </div>
        <div className="fld">
          <label htmlFor="b-formato">Formato</label>
          <select id="b-formato" name="formato" defaultValue={FORMATI[0]}>
            {FORMATI.map(x => <option key={x}>{x}</option>)}
          </select>
        </div>
      </div>
      <div className="fld--row">
        <div className="fld">
          <label htmlFor="b-dal">Dal</label>
          <input id="b-dal" name="dal" type="date" />
        </div>
        <div className="fld">
          <label htmlFor="b-budget">Budget indicativo (CHF)</label>
          <input id="b-budget" name="budget" type="text" placeholder="Es. 2'000 / mese" />
        </div>
      </div>
      <div className="fld">
        <label htmlFor="b-msg">Messaggio</label>
        <textarea id="b-msg" name="msg" rows={3} placeholder="Obiettivi, rubriche d'interesse, periodo…" />
      </div>
      <button className="btn btn--red btn--block" type="submit" disabled={sending}>
        {sending ? 'Invio…' : 'Invia richiesta'}
      </button>
      {errore && (
        <p style={{ marginTop: 12, fontSize: 14, color: '#A4222C' }}>
          Invio non riuscito. Scrivici direttamente a <a href="mailto:pubblicita@tuttoitalia.ch">pubblicita@tuttoitalia.ch</a>.
        </p>
      )}
    </form>
  )
}
