'use client'

// «Conferma la tua identità» dentro i moduli (Cirano, 17.11.2026): prefisso del paese (+41 di partenza,
// tutti i paesi selezionabili) e numero, poi il codice SMS nella stessa riga. Niente finestra separata.
// Stato e invio: /api/pubblico/community/telefono (gestionale, Twilio Verify).
import CampoScelta from '@/components/CampoScelta'
import { useEffect, useMemo, useState } from 'react'
import type { Lang } from '@/lib/i18n'
import { api, ADMIN } from '@/lib/community'
import { leggiMembro } from '@/lib/membro'
import { nomePaese } from '@/lib/luoghi'
import { campo, btnPieno } from './Annunci'

// Prefissi internazionali (ISO paese -> prefisso)
const PREFISSI: Record<string, string> = {
  CH: '41', IT: '39', DE: '49', FR: '33', AT: '43', LI: '423', SM: '378', VA: '379', MC: '377', ES: '34', PT: '351', GB: '44', IE: '353',
  BE: '32', NL: '31', LU: '352', DK: '45', SE: '46', NO: '47', FI: '358', IS: '354', PL: '48', CZ: '420', SK: '421', HU: '36', SI: '386',
  HR: '385', BA: '387', RS: '381', ME: '382', MK: '389', AL: '355', XK: '383', GR: '30', CY: '357', MT: '356', BG: '359', RO: '40',
  MD: '373', UA: '380', BY: '375', LT: '370', LV: '371', EE: '372', RU: '7', TR: '90', GE: '995', AM: '374', AZ: '994', IL: '972',
  LB: '961', JO: '962', SY: '963', IQ: '964', SA: '966', AE: '971', QA: '974', KW: '965', BH: '973', OM: '968', YE: '967', IR: '98',
  EG: '20', MA: '212', DZ: '213', TN: '216', LY: '218', SN: '221', CI: '225', GH: '233', NG: '234', CM: '237', ET: '251', KE: '254',
  TZ: '255', UG: '256', RW: '250', AO: '244', MZ: '258', ZA: '27', MU: '230', MG: '261', CV: '238', ER: '291', SO: '252',
  US: '1', CA: '1', MX: '52', GT: '502', SV: '503', HN: '504', NI: '505', CR: '506', PA: '507', CU: '53', DO: '1', PR: '1', JM: '1',
  CO: '57', VE: '58', EC: '593', PE: '51', BO: '591', PY: '595', UY: '598', AR: '54', CL: '56', BR: '55',
  IN: '91', PK: '92', BD: '880', LK: '94', NP: '977', CN: '86', HK: '852', TW: '886', JP: '81', KR: '82', PH: '63', VN: '84',
  TH: '66', MY: '60', SG: '65', ID: '62', KH: '855', AU: '61', NZ: '64',
}
const IN_TESTA = ['CH', 'IT', 'DE', 'FR', 'AT', 'LI']

type Stato = { richiesta: boolean; verificato: boolean; telefono: string | null; emailOk?: boolean }

// Conferma dell'email (17.11.2026): chi si è registrato con email e password e non ha ancora cliccato il
// link dell'email di benvenuto non pubblica. Il riquadro permette di farsi rimandare l'email.
const TE: Record<Lang, { titolo: string; testo: string; reinvia: string; inviata: string; ricarica: string }> = {
  it: { titolo: 'Conferma la tua email', testo: 'Clicca il bottone «Conferma la tua email» nell\'email di benvenuto che ti abbiamo mandato.', reinvia: 'Invia di nuovo l\'email', inviata: 'Email inviata. Controlla anche la cartella spam.', ricarica: 'Ho confermato' },
  de: { titolo: 'Bestätige deine E-Mail', testo: 'Klicke in der Willkommens-E-Mail auf den Knopf «E-Mail bestätigen».', reinvia: 'E-Mail erneut senden', inviata: 'E-Mail gesendet. Prüfe auch den Spam-Ordner.', ricarica: 'Ich habe bestätigt' },
  fr: { titolo: 'Confirmez votre e-mail', testo: 'Cliquez sur le bouton « Confirmer mon e-mail » dans l\'e-mail de bienvenue que nous vous avons envoyé.', reinvia: 'Renvoyer l\'e-mail', inviata: 'E-mail envoyé. Vérifiez aussi le dossier spam.', ricarica: 'J\'ai confirmé' },
  en: { titolo: 'Confirm your email', testo: 'Click the «Confirm your email» button in the welcome email we sent you.', reinvia: 'Send the email again', inviata: 'Email sent. Please also check your spam folder.', ricarica: 'I have confirmed' },
}

function ConfermaEmail({ lang, onCambio }: { lang: Lang; onCambio: () => void }) {
  const t = TE[lang] || TE.it
  const [inviata, setInviata] = useState(false)
  const [busy, setBusy] = useState(false)
  async function reinvia() {
    setBusy(true)
    try {
      const m = leggiMembro()
      const r = await fetch(`${ADMIN}/api/pubblico/auth/conferma`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(m ? { Authorization: `Bearer ${m.token}` } : {}) }, body: JSON.stringify({ lang }) })
      const d = await r.json().catch(() => ({}))
      if (d?.confermata) onCambio(); else if (r.ok) setInviata(true)
    } catch { /* riprova */ } finally { setBusy(false) }
  }
  return (
    <div className="rounded-xl border-[1.5px] border-primary bg-primary/5 p-4 space-y-3">
      <div className="flex items-center gap-2 font-cooper font-bold text-[15px] text-ink">
        <span className="w-[22px] h-[22px] rounded-full bg-primary text-white flex items-center justify-center text-[13px]">@</span>
        {t.titolo}
      </div>
      <p className="font-sans text-[14px] text-corpo m-0">{inviata ? t.inviata : t.testo}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={btnPieno} disabled={busy || inviata} onClick={reinvia}>{t.reinvia}</button>
        <button type="button" className="font-sans text-[14px] underline text-ink px-2" onClick={onCambio}>{t.ricarica}</button>
      </div>
    </div>
  )
}

const T: Record<Lang, {
  titolo: string; fatto: string; obbl: string; fattoTag: string; prefisso: string; numero: string; invia: string; inviato: string
  cambia: string; codice: string; conferma: string; ancora: string
  err: Record<'numero' | 'usato' | 'troppi' | 'codice' | 'scaduto' | 'servizio' | 'generico', string>
}> = {
  it: {
    titolo: 'Conferma la tua identità', fatto: 'Identità confermata', obbl: 'Obbligatorio', fattoTag: 'Fatto', prefisso: 'Prefisso',
    numero: 'Numero di cellulare', invia: 'Invia il codice', inviato: 'Codice inviato a', cambia: 'Cambia numero',
    codice: 'Codice ricevuto via SMS', conferma: 'Conferma', ancora: 'Invia di nuovo',
    err: { numero: 'Numero non valido. Controlla prefisso e numero.', usato: 'Questo numero è già collegato ad altri account.', troppi: 'Troppi tentativi. Riprova più tardi.', codice: 'Codice sbagliato. Controlla l\'SMS e riprova.', scaduto: 'Il codice è scaduto. Fatti inviare un codice nuovo.', servizio: 'Invio non riuscito. Riprova tra qualche minuto.', generico: 'Qualcosa non ha funzionato. Riprova.' },
  },
  de: {
    titolo: 'Bestätige deine Identität', fatto: 'Identität bestätigt', obbl: 'Pflicht', fattoTag: 'Erledigt', prefisso: 'Vorwahl',
    numero: 'Handynummer', invia: 'Code senden', inviato: 'Code gesendet an', cambia: 'Nummer ändern',
    codice: 'Code aus der SMS', conferma: 'Bestätigen', ancora: 'Erneut senden',
    err: { numero: 'Ungültige Nummer. Prüfe Vorwahl und Nummer.', usato: 'Diese Nummer ist bereits mit anderen Konten verbunden.', troppi: 'Zu viele Versuche. Versuche es später noch einmal.', codice: 'Falscher Code. Prüfe die SMS und versuche es erneut.', scaduto: 'Der Code ist abgelaufen. Lass dir einen neuen senden.', servizio: 'Versand fehlgeschlagen. Versuche es in ein paar Minuten noch einmal.', generico: 'Etwas hat nicht funktioniert. Versuche es erneut.' },
  },
  fr: {
    titolo: 'Confirmez votre identité', fatto: 'Identité confirmée', obbl: 'Obligatoire', fattoTag: 'Fait', prefisso: 'Indicatif',
    numero: 'Numéro de portable', invia: 'Envoyer le code', inviato: 'Code envoyé au', cambia: 'Changer de numéro',
    codice: 'Code reçu par SMS', conferma: 'Confirmer', ancora: 'Renvoyer',
    err: { numero: 'Numéro non valable. Vérifiez l\'indicatif et le numéro.', usato: 'Ce numéro est déjà lié à d\'autres comptes.', troppi: 'Trop de tentatives. Réessayez plus tard.', codice: 'Code erroné. Vérifiez le SMS et réessayez.', scaduto: 'Le code a expiré. Demandez-en un nouveau.', servizio: 'L\'envoi a échoué. Réessayez dans quelques minutes.', generico: 'Quelque chose n\'a pas fonctionné. Réessayez.' },
  },
  en: {
    titolo: 'Confirm your identity', fatto: 'Identity confirmed', obbl: 'Required', fattoTag: 'Done', prefisso: 'Country code',
    numero: 'Mobile number', invia: 'Send the code', inviato: 'Code sent to', cambia: 'Change number',
    codice: 'Code received by SMS', conferma: 'Confirm', ancora: 'Send again',
    err: { numero: 'Invalid number. Check the country code and number.', usato: 'This number is already linked to other accounts.', troppi: 'Too many attempts. Please try again later.', codice: 'Wrong code. Check the SMS and try again.', scaduto: 'The code has expired. Request a new one.', servizio: 'Sending failed. Please try again in a few minutes.', generico: 'Something went wrong. Please try again.' },
  },
}

/** Stato della conferma del membro: null finché non arriva. */
export function useIdentita() {
  const [stato, setStato] = useState<Stato | null>(null)
  // se lo stato non arriva il modulo resta usabile: il gestionale controlla comunque alla pubblicazione
  const leggi = () => api('telefono').then(r => setStato(r.ok ? r.dati : { richiesta: false, verificato: false, telefono: null })).catch(() => setStato({ richiesta: false, verificato: false, telefono: null }))
  useEffect(() => { leggi() }, [])
  return { stato, leggi }
}

/** true quando si può pubblicare: conferma non richiesta o già fatta. */
export const identitaPronta = (s: Stato | null) => !!s && s.emailOk !== false && (!s.richiesta || s.verificato)

export default function VerificaInline({ lang, stato, onCambio }: { lang: Lang; stato: Stato | null; onCambio: () => void }) {
  const t = T[lang] || T.it
  const [paese, setPaese] = useState('CH')
  const [numero, setNumero] = useState('')
  const [fase, setFase] = useState<'numero' | 'codice'>('numero')
  const [codice, setCodice] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const paesi = useMemo(() => {
    const tutti = Object.keys(PREFISSI).map(cc => ({ cc, nome: nomePaese(cc, lang) }))
    const resto = tutti.filter(p => !IN_TESTA.includes(p.cc)).sort((a, b) => a.nome.localeCompare(b.nome, lang))
    return [...IN_TESTA.map(cc => tutti.find(p => p.cc === cc)!), ...resto]
  }, [lang])

  if (stato?.emailOk === false) return <ConfermaEmail lang={lang} onCambio={onCambio} />
  if (!stato?.richiesta) return null

  // numero completo: prefisso + cifre senza lo zero iniziale (079... -> +41 79...)
  const completo = `+${PREFISSI[paese]}${numero.replace(/\D/g, '').replace(/^0+/, '')}`
  const leggibile = `+${PREFISSI[paese]} ${numero.replace(/^0+/, '').trim()}`
  const messaggio = (c: string) => (t.err as Record<string, string>)[c] || t.err.generico

  async function chiama(corpo: Record<string, string>) {
    setBusy(true); setErr('')
    try {
      const r = await api('telefono', { method: 'POST', body: JSON.stringify(corpo) })
      if (!r.ok) setErr(messaggio(String(r.dati?.codice || '')))
      return r.ok
    } catch { setErr(t.err.generico); return false } finally { setBusy(false) }
  }

  const box = 'rounded-xl border-[1.5px] p-4 space-y-3'
  if (stato.verificato) {
    return (
      <div className={`${box} border-green-700/70 bg-green-50 dark:bg-green-950/30`}>
        <div className="flex items-center gap-2 font-cooper font-bold text-[15px] text-ink">
          <span className="w-[22px] h-[22px] rounded-full bg-green-700 text-white flex items-center justify-center text-[13px]">✓</span>
          {t.fatto}
          <span className="ml-auto font-sans text-[11px] font-semibold uppercase tracking-wide text-green-700 dark:text-[rgb(var(--ev-verde-testo))]">{t.fattoTag}</span>
        </div>
        <p className="font-sans text-[15px] font-semibold text-green-700 dark:text-[rgb(var(--ev-verde-testo))] m-0">{stato.telefono}</p>
      </div>
    )
  }

  return (
    <div className={`${box} border-primary bg-primary/5`}>
      <div className="flex items-center gap-2 font-cooper font-bold text-[15px] text-ink">
        <span className="w-[22px] h-[22px] rounded-full bg-primary text-white flex items-center justify-center text-[13px]">1</span>
        {t.titolo}
        <span className="ml-auto font-sans text-[11px] font-semibold uppercase tracking-wide text-primary">{t.obbl}</span>
      </div>

      {fase === 'numero' ? (
        <>
          <div>
            <label htmlFor="vi-numero" className="meta-text block mb-1">{t.numero}</label>
            <div className="flex gap-2">
              <CampoScelta ariaLabel={t.prefisso} voci={paesi.map(p => ({ id: p.cc, nome: `${p.cc} +${PREFISSI[p.cc]}` }))} valore={paese} onScegli={setPaese} obbligatorio contenitore="w-[124px] shrink-0" className={`${campo} !w-full text-[16px]`} />
              <input id="vi-numero" type="tel" inputMode="tel" autoComplete="tel-national" value={numero} placeholder={paese === 'CH' ? '79 123 45 67' : ''}
                onChange={e => setNumero(e.target.value.replace(/[^\d\s]/g, '').slice(0, 18))} className={`${campo} text-[16px]`}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); if (numero.replace(/\D/g, '').length >= 6 && !busy) chiama({ azione: 'invia', telefono: completo, lang }).then(ok => { if (ok) setFase('codice') }) } }} />
            </div>
          </div>
          {err && <p className="font-sans text-[14px] text-primary m-0">{err}</p>}
          <button type="button" className={btnPieno} disabled={busy || numero.replace(/\D/g, '').length < 6}
            onClick={() => chiama({ azione: 'invia', telefono: completo, lang }).then(ok => { if (ok) { setFase('codice'); setCodice('') } })}>{t.invia}</button>
        </>
      ) : (
        <>
          <p className="font-sans text-[14px] text-corpo m-0">
            {t.inviato} <strong className="text-ink">{leggibile}</strong> · <button type="button" className="underline text-ink" onClick={() => { setFase('numero'); setErr('') }}>{t.cambia}</button>
          </p>
          <div>
            <label htmlFor="vi-codice" className="meta-text block mb-1">{t.codice}</label>
            <div className="flex gap-2">
              <input id="vi-codice" type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={10} value={codice}
                onChange={e => setCodice(e.target.value.replace(/\D/g, ''))} className={`${campo} text-[16px] tracking-[0.4em] text-center`}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); if (codice.length >= 4 && !busy) chiama({ azione: 'verifica', telefono: completo, codice }).then(ok => { if (ok) onCambio() }) } }} />
              <button type="button" className={btnPieno} disabled={busy || codice.length < 4}
                onClick={() => chiama({ azione: 'verifica', telefono: completo, codice }).then(ok => { if (ok) onCambio() })}>{t.conferma}</button>
            </div>
          </div>
          {err && <p className="font-sans text-[14px] text-primary m-0">{err}</p>}
          <button type="button" className="font-sans text-[14px] underline text-ink" disabled={busy}
            onClick={() => chiama({ azione: 'invia', telefono: completo, lang })}>{t.ancora}</button>
        </>
      )}
    </div>
  )
}
