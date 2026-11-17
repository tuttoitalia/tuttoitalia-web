'use client'

import { useState } from 'react'
import type { Lang } from '@/lib/i18n'

// A fine lavoro il collaboratore da' da 1 a 5 stelle al lavoro svolto, con un commento facoltativo
// (18.11.2026). Lo vede l'ufficio nella scheda persona del gestionale (lib/staff-valutazioni.ts).
const T: Record<Lang, { domanda: string; commento: string; invia: string; grazie: string; tuo: string; err: string }> = {
  it: { domanda: 'Com’è andata?', commento: 'Un commento, se vuoi', invia: 'Invia il voto', grazie: 'Grazie, il tuo voto è arrivato.', tuo: 'Il tuo voto', err: 'Voto non inviato, riprova.' },
  de: { domanda: 'Wie war es?', commento: 'Ein Kommentar, wenn du möchtest', invia: 'Bewertung senden', grazie: 'Danke, deine Bewertung ist angekommen.', tuo: 'Deine Bewertung', err: 'Bewertung nicht gesendet, bitte erneut versuchen.' },
  fr: { domanda: 'Comment ça s’est passé ?', commento: 'Un commentaire, si vous voulez', invia: 'Envoyer la note', grazie: 'Merci, votre note est bien arrivée.', tuo: 'Votre note', err: 'Note non envoyée, réessayez.' },
  en: { domanda: 'How did it go?', commento: 'A comment, if you like', invia: 'Send rating', grazie: 'Thank you, your rating has arrived.', tuo: 'Your rating', err: 'Rating not sent, please try again.' },
}

export default function VotoLavoro({ lang, mioVoto, onInvia }: {
  lang: Lang; mioVoto: { stelle: number; commento?: string | null } | null
  onInvia: (stelle: number, commento: string) => Promise<void>
}) {
  const t = T[lang] || T.it
  const [stelle, setStelle] = useState(0)
  const [commento, setCommento] = useState('')
  const [invio, setInvio] = useState(false)
  const [err, setErr] = useState('')

  if (mioVoto) return (
    <div className="w-full text-[14px] text-corpo">{t.tuo} <span className="text-[#c99a06] tracking-[2px]">{'★'.repeat(mioVoto.stelle)}</span><span className="text-line tracking-[2px]">{'★'.repeat(5 - mioVoto.stelle)}</span></div>
  )
  return (
    <div className="w-full mt-2 rounded-[14px] border border-line p-3">
      <div className="font-semibold text-ink text-[15px]">{t.domanda}</div>
      <div className="flex gap-1 my-1.5">
        {[1, 2, 3, 4, 5].map(n => (
          <button key={n} type="button" aria-label={`${n}/5`} onClick={() => setStelle(n)}
            className={`text-[32px] leading-none ${n <= stelle ? 'text-[#e0a800]' : 'text-line'}`}>★</button>
        ))}
      </div>
      {stelle > 0 && <>
        <textarea rows={2} value={commento} maxLength={1000} onChange={e => setCommento(e.target.value)} placeholder={t.commento}
          className="w-full border-[1.5px] border-line rounded-[12px] px-3 py-2 bg-card text-ink text-[16px] focus:outline-none focus:border-ink" />
        <button type="button" disabled={invio} onClick={async () => { setInvio(true); setErr(''); try { await onInvia(stelle, commento.trim()) } catch { setErr(t.err) } finally { setInvio(false) } }}
          className="mt-2 h-[44px] px-5 rounded-[12px] bg-primary text-white font-bold text-[14.5px] disabled:opacity-50">{t.invia}</button>
      </>}
      {err && <p className="text-primary text-[14px] mt-1">{err}</p>}
    </div>
  )
}
