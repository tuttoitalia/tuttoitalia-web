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
      `Formato: ${f.get('formato') || ''}`,
      `Dal: ${f.get('dal') || ''}`,
      `Budget indicativo (CHF): ${f.get('budget') || ''}`,
      '',
      `${f.get('msg') || ''}`,
    ].join('\n')
    window.location.href =
      'mailto:cirano@tuttoitalia.ch?subject=' +
      encodeURIComponent('Richiesta spazio pubblicitario su tuttoItalia.ch') +
      '&body=' + encodeURIComponent(body)
    setSent(true)
  }

  if (sent) {
    return (
      <div className="text-center py-8">
        <div className="font-cooper font-bold text-[22px] text-ink">Grazie, richiesta pronta.</div>
        <p className="font-sans text-[15px] text-adlabel mt-2">
          Si è aperta la bozza nel tuo programma di posta: controlla e invia. Se non si apre,
          scrivici direttamente a{' '}
          <a href="mailto:cirano@tuttoitalia.ch" className="text-primary underline">cirano@tuttoitalia.ch</a>.
        </p>
      </div>
    )
  }

  const fld = 'w-full border border-line px-3 py-2.5 font-sans text-[15px] text-corpo bg-white focus:outline-none focus:border-ink'
  const lbl = 'block font-cooper font-bold text-[12px] uppercase tracking-wide text-adlabel mb-1'

  return (
    <form onSubmit={submit} className="grid sm:grid-cols-2 gap-4 text-left">
      <div>
        <label className={lbl} htmlFor="b-nome">Nome / Azienda</label>
        <input className={fld} id="b-nome" name="nome" type="text" placeholder="Es. Rossi Media GmbH" required />
      </div>
      <div>
        <label className={lbl} htmlFor="b-email">Email</label>
        <input className={fld} id="b-email" name="email" type="email" placeholder="nome@azienda.ch" required />
      </div>
      <div>
        <label className={lbl} htmlFor="b-formato">Formato</label>
        <select className={fld} id="b-formato" name="formato" defaultValue={FORMATI[0]}>
          {FORMATI.map(x => <option key={x}>{x}</option>)}
        </select>
      </div>
      <div>
        <label className={lbl} htmlFor="b-dal">Dal</label>
        <input className={fld} id="b-dal" name="dal" type="date" />
      </div>
      <div className="sm:col-span-2">
        <label className={lbl} htmlFor="b-budget">Budget indicativo (CHF)</label>
        <input className={fld} id="b-budget" name="budget" type="text" placeholder="Es. 2'000" />
      </div>
      <div className="sm:col-span-2">
        <label className={lbl} htmlFor="b-msg">Messaggio</label>
        <textarea className={fld} id="b-msg" name="msg" rows={3} placeholder="Obiettivi, rubriche d'interesse, periodo…" />
      </div>
      <div className="sm:col-span-2 text-center">
        <button type="submit" className="btn-red w-full sm:w-auto">Invia richiesta</button>
      </div>
    </form>
  )
}
