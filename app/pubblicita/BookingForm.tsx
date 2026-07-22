'use client'

import { useState } from 'react'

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

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const body = [
      `Nome / Azienda: ${f.get('nome') || ''}`,
      `Email: ${f.get('email') || ''}`,
      `Agenzia: ${f.get('agenzia') || ''}`,
      `Formato: ${f.get('formato') || ''}`,
      `Dal: ${f.get('dal') || ''}`,
      `Budget indicativo (CHF): ${f.get('budget') || ''}`,
      '',
      `${f.get('msg') || ''}`,
    ].join('\n')
    window.location.href =
      'mailto:pubblicita@tuttoitalia.ch?subject=' +
      encodeURIComponent('Richiesta spazio pubblicitario su tuttoItalia.ch') +
      '&body=' + encodeURIComponent(body)
    setSent(true)
  }

  if (sent) {
    return (
      <div className="book-done">
        <b>Grazie, richiesta pronta.</b>
        <p>
          Si è aperta la bozza nel tuo programma di posta: controlla e invia. Se non si apre,
          scrivici direttamente a <a href="mailto:pubblicita@tuttoitalia.ch">pubblicita@tuttoitalia.ch</a>.
        </p>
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
      <button className="btn btn--red btn--block" type="submit">Invia richiesta</button>
    </form>
  )
}
