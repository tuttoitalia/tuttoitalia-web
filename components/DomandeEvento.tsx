'use client'

import { useCallback, useEffect, useState } from 'react'
import { leggiMembro, salvaMembro, type Membro } from '@/lib/membro'
import { senzaTrattinoDeep } from '@/lib/senza-trattino.mjs'
import { T, AuthGate, Composer, CommentoRiga, type Commento } from '@/components/Commenti'
import type { Lang } from '@/lib/i18n'

// Riquadro sotto le "Domande frequenti" della scheda evento: il lettore puo'
//  - chiederci qualcosa in privato (arriva in "Richieste dal sito" del gestionale, nessun login)
//  - pubblicare una domanda, a cui rispondono la redazione o gli altri lettori
//  - lasciare un commento
// Domande pubbliche e commenti usano il sistema commenti degli articoli (membri del sito),
// con chiave "evento:<id>#domande" e "evento:<id>": l'id dell'evento non cambia se si
// corregge il titolo o la data, lo slug si'. Si modera dalla scheda evento nel gestionale.

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'

type Modo = 'privata' | 'domanda' | 'commento'

const TD = {
  it: {
    schede: { privata: ['Chiedi alla redazione', 'La domanda arriva solo a noi e non viene pubblicata.'], domanda: ['Pubblica una domanda', 'La domanda resta visibile qui sotto: possono rispondere la redazione e gli altri lettori.'], commento: ['Lascia un commento', 'Racconta cosa ne pensi, se ci sarai o com’è andata.'] },
    scriviDomanda: 'Scrivi la tua domanda…', pubblica: 'Pubblica la domanda', soloMembri: 'Per pubblicare una domanda devi essere membro di Tuttoitalia.', accedi: 'Accedi per pubblicare', scriviCommento: 'Scrivi un commento…',
    titolo: 'Hai una domanda su questo evento?', sotto: 'Scrivici, oppure confrontati con gli altri lettori.', come: 'Come vuoi scriverci',
    off: 'Al momento non si può pubblicare. Riprova più tardi, oppure chiedi direttamente alla redazione.',
    domandeLettori: 'Domande dei lettori', commenti: 'Commenti',
    errore: 'Invio non riuscito, riprova.', grazie: 'Grazie, abbiamo ricevuto la tua domanda.', grazie2: 'La legge la redazione: se possiamo aiutarti, ti scriviamo all’indirizzo che hai indicato.', altra: 'Fai un’altra domanda',
    nome: 'Nome e cognome', email: 'Email', laDomanda: 'La tua domanda', invio: 'Invio…', invia: 'Invia la domanda',
  },
  de: {
    schede: { privata: ['Frage an die Redaktion', 'Die Frage geht nur an uns und wird nicht veröffentlicht.'], domanda: ['Frage veröffentlichen', 'Die Frage bleibt hier unten sichtbar: Antworten können die Redaktion und andere Leser.'], commento: ['Kommentar schreiben', 'Erzähl, was du denkst, ob du dabei bist oder wie es war.'] },
    scriviDomanda: 'Schreib deine Frage…', pubblica: 'Frage veröffentlichen', soloMembri: 'Um eine Frage zu veröffentlichen, musst du Mitglied von Tuttoitalia sein.', accedi: 'Anmelden zum Veröffentlichen', scriviCommento: 'Schreib einen Kommentar…',
    titolo: 'Hast du eine Frage zu diesem Event?', sotto: 'Schreib uns oder tausch dich mit anderen Lesern aus.', come: 'Wie möchtest du uns schreiben',
    off: 'Veröffentlichen ist im Moment nicht möglich. Versuch es später nochmals oder frag direkt die Redaktion.',
    domandeLettori: 'Fragen der Leser', commenti: 'Kommentare',
    errore: 'Senden fehlgeschlagen, bitte nochmals versuchen.', grazie: 'Danke, wir haben deine Frage erhalten.', grazie2: 'Die Redaktion liest sie: Wenn wir helfen können, schreiben wir dir an die angegebene Adresse.', altra: 'Weitere Frage stellen',
    nome: 'Vor- und Nachname', email: 'E-Mail', laDomanda: 'Deine Frage', invio: 'Wird gesendet…', invia: 'Frage senden',
  },
  fr: {
    schede: { privata: ['Demander à la rédaction', 'La question arrive seulement chez nous et n’est pas publiée.'], domanda: ['Publier une question', 'La question reste visible ci-dessous : la rédaction et les autres lecteurs peuvent répondre.'], commento: ['Laisser un commentaire', 'Dis ce que tu en penses, si tu y seras ou comment ça s’est passé.'] },
    scriviDomanda: 'Écris ta question…', pubblica: 'Publier la question', soloMembri: 'Pour publier une question, tu dois être membre de Tuttoitalia.', accedi: 'Se connecter pour publier', scriviCommento: 'Écris un commentaire…',
    titolo: 'Une question sur cet événement ?', sotto: 'Écris-nous ou échange avec les autres lecteurs.', come: 'Comment veux-tu nous écrire',
    off: 'Impossible de publier pour le moment. Réessaie plus tard ou demande directement à la rédaction.',
    domandeLettori: 'Questions des lecteurs', commenti: 'Commentaires',
    errore: 'Envoi impossible, réessaie.', grazie: 'Merci, nous avons bien reçu ta question.', grazie2: 'La rédaction la lit : si nous pouvons t’aider, nous t’écrivons à l’adresse indiquée.', altra: 'Poser une autre question',
    nome: 'Prénom et nom', email: 'E-mail', laDomanda: 'Ta question', invio: 'Envoi…', invia: 'Envoyer la question',
  },
  en: {
    schede: { privata: ['Ask the editors', 'Your question reaches only us and is not published.'], domanda: ['Post a question', 'The question stays visible below: the editors and other readers can answer.'], commento: ['Leave a comment', 'Tell us what you think, whether you’ll be there or how it went.'] },
    scriviDomanda: 'Write your question…', pubblica: 'Post the question', soloMembri: 'You need to be a Tuttoitalia member to post a question.', accedi: 'Sign in to post', scriviCommento: 'Write a comment…',
    titolo: 'Do you have a question about this event?', sotto: 'Write to us, or talk with other readers.', come: 'How would you like to write to us',
    off: 'Posting is not possible right now. Try again later, or ask the editors directly.',
    domandeLettori: 'Readers’ questions', commenti: 'Comments',
    errore: 'Sending failed, please try again.', grazie: 'Thank you, we have received your question.', grazie2: 'The editors read it: if we can help, we will write to the address you gave.', altra: 'Ask another question',
    nome: 'First and last name', email: 'Email', laDomanda: 'Your question', invio: 'Sending…', invia: 'Send the question',
  },
}
type TestiDomande = typeof TD.it
const MODI: Modo[] = ['privata', 'domanda', 'commento']

export default function DomandeEvento({ eventoId, titolo, dataEvento, lang = 'it' }: { eventoId: string; titolo: string; dataEvento?: string | null; lang?: Lang }) {
  const td = TD[lang]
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

  const t = T[lang]
  const extra = { titolo, pagina }
  const tDomanda = { ...t, scrivi: td.scriviDomanda, invia: td.pubblica, soloMembri: td.soloMembri, accedi: td.accedi }
  const tCommento = { ...t, scrivi: td.scriviCommento }

  return (
    <div className="mt-10 max-w-[760px]">
      <div className="rounded-2xl border border-line bg-page p-5 sm:p-6">
        <h3 className="font-cooper font-bold text-ink text-[20px] leading-7">{td.titolo}</h3>
        <p className="font-sans text-[15px] leading-6 text-corpo mt-1">{td.sotto}</p>

        <div className="flex flex-wrap gap-2 mt-4" role="tablist" aria-label={td.come}>
          {MODI.map(id => (
            <button key={id} type="button" role="tab" aria-selected={modo === id} onClick={() => setModo(id)}
              className={`font-sans text-[14px] px-4 py-1.5 rounded-full border transition-colors
                ${modo === id ? 'border-primary text-primary bg-primary/5' : 'border-line text-corpo hover:text-ink'}`}>
              {td.schede[id][0]}
            </button>
          ))}
        </div>
        <p className="font-sans text-[14px] leading-6 text-corpo mt-3">{td.schede[modo][1]}</p>

        <div className="mt-4">
          {modo === 'privata' && <DomandaPrivata titolo={titolo} dataEvento={dataEvento} membro={membro} pagina={pagina} lang={lang} td={td} />}

          {modo !== 'privata' && stato === 'off' && (
            <p className="font-sans text-[15px] leading-7 text-corpo">{td.off}</p>
          )}
          {modo !== 'privata' && stato !== 'off' && (
            membro ? (
              <Composer key={modo} slug={modo === 'domanda' ? chiaveDomande : chiaveCommenti} membro={membro}
                t={modo === 'domanda' ? tDomanda : tCommento} extra={extra}
                onNuovo={carica} onEsci={() => { salvaMembro(null); setMembro(null) }} />
            ) : (
              <AuthGate t={modo === 'domanda' ? tDomanda : tCommento} lang={lang} onEntra={m => { setMembro(m); salvaMembro(m) }} />
            )
          )}
        </div>
      </div>

      {stato === 'on' && <Elenco titolo={td.domandeLettori} lista={domande} t={t} chiave={chiaveDomande} membro={membro} onCambia={carica} extra={extra} />}
      {stato === 'on' && <Elenco titolo={td.commenti} lista={commenti} t={t} chiave={chiaveCommenti} membro={membro} onCambia={carica} extra={extra} />}
    </div>
  )
}

function Elenco({ titolo, lista, chiave, membro, onCambia, extra, t }: {
  t: Record<string, string>; titolo: string; lista: Commento[]; chiave: string; membro: Membro; onCambia: () => void; extra: Record<string, string>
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
          <CommentoRiga key={c.id} c={c} figli={lista.filter(f => f.parent_id === c.id)} t={t}
            slug={chiave} membro={membro} onCambia={onCambia} extra={extra} />
        ))}
      </div>
    </div>
  )
}

// Domanda privata: niente login, va nel modulo pubblico del gestionale (Richieste dal sito).
function DomandaPrivata({ titolo, dataEvento, membro, pagina, lang, td }: { titolo: string; dataEvento?: string | null; membro: Membro; pagina: string; lang: Lang; td: TestiDomande }) {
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
          tipo: 'domanda_evento', lang, hp, replyTo: email.trim(), pagina,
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
      if (!r.ok || !d?.success) throw new Error(d?.error || td.errore)
      setEsito('ok'); setDomanda('')
    } catch (e) {
      setEsito(e instanceof Error ? e.message : td.errore)
    } finally { setInvio(false) }
  }

  if (esito === 'ok') {
    return (
      <div className="rounded-xl border border-line bg-card p-4">
        <p className="font-sans text-[15px] leading-6 text-ink">{td.grazie}</p>
        <p className="font-sans text-[14px] leading-6 text-corpo mt-1">{td.grazie2}</p>
        <button type="button" onClick={() => setEsito(null)} className="mt-2 font-sans text-[14px] text-primary hover:underline">{td.altra}</button>
      </div>
    )
  }

  const campo = 'w-full rounded-xl border border-line bg-card px-3 py-2 font-sans text-[16px] text-ink placeholder:text-meta focus:outline-none focus:border-primary'
  return (
    <div className="space-y-3">
      <div className="grid sm:grid-cols-2 gap-3">
        <input value={nome} onChange={e => setNome(e.target.value)} placeholder={td.nome} autoComplete="name" className={campo} aria-label={td.nome} />
        <input value={email} onChange={e => setEmail(e.target.value)} placeholder={td.email} type="email" autoComplete="email" className={campo} aria-label={td.email} />
      </div>
      <textarea value={domanda} onChange={e => setDomanda(e.target.value)} rows={3} placeholder={td.laDomanda} className={`${campo} resize-y`} aria-label={td.laDomanda} />
      {/* trappola per i bot: invisibile alle persone */}
      <input value={hp} onChange={e => setHp(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      {esito && <p className="text-[14px] text-primary">{esito}</p>}
      <div className="flex justify-end">
        <button type="button" onClick={invia} disabled={!pronto || invio}
          className="rounded-full bg-primary text-white font-sans text-[14px] px-5 py-2 disabled:opacity-50 hover:bg-primary/90 transition-colors">
          {invio ? td.invio : td.invia}
        </button>
      </div>
    </div>
  )
}
