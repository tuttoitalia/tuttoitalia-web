'use client'

// Percorso di richiesta a passi (obiettivo, pubblico, periodo e budget, proposta e contatto).
// L'invio usa lo stesso endpoint di prima: POST {ADMIN}/api/pubblico/form con tipo "pubblicita".
// L'API manda un'email alla redazione e registra la richiesta nel gestionale:
// NON manda una copia al richiedente, quindi la pagina non la promette.

import '@/lib/primo-del-mese'
import { useEffect, useRef, useState } from 'react'
import { LAVORO_PUBBLICO } from '@/lib/lavoro-lancio'
import { useTurnstile } from '@/lib/useTurnstile'
import { TESTI_PUBB, type LinguaPubb, type Obiettivo } from './testi'
import PubblicoMappa, { type Centro } from './PubblicoMappa'

const ADMIN = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://my.tuttoitalia.ch'
const MAIL = 'pubblicita@tuttoitalia.ch'
const MAX = 4
const RE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PREF_LAVORO: Record<LinguaPubb, string> = { it: '', de: '/de', fr: '/fr', en: '/en' }

// Icone degli obiettivi, solo nella variante premium (modulo dentro la testata)
const ICONE_OBIETTIVI: Record<Obiettivo, string> = {
  evento: 'M3 8a2 2 0 0 0 0 4v4h18v-4a2 2 0 0 1 0-4V4H3zM14 4v12',
  marca: 'M3 10l2-6h14l2 6M4 10v10h16V10M3 10h18M9 20v-6h6v6',
  prodotto: 'M20 12l-8 8-9-9V3h8zM7.5 7.5h.01',
  apertura: 'M3 21h18M5 21V9l7-5 7 5v12M10 21v-6h4v6',
  giubileo: 'M3.5 5h17v15.5h-17zM8 3v4M16 3v4M3.5 10h17M9 15h6',
  personale: 'M16 20v-2a4 4 0 0 0-8 0v2M12 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M20 20v-1.5a3 3 0 0 0-2.5-3M4 20v-1.5a3 3 0 0 1 2.5-3',
}
const Freccia = ({ d }: { d: string }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
)

export default function BookingForm({ lang = 'it', premium = false, idp = '' }: { lang?: LinguaPubb; premium?: boolean; idp?: string }) {
  const t = TESTI_PUBB[lang] ?? TESTI_PUBB.it
  const f = t.form
  // La redazione legge sempre in italiano: obiettivo, zone, rubriche e proposta
  // vanno nell'email con i testi italiani (stessa posizione nelle liste delle 4 lingue).
  const fIt = TESTI_PUBB.it.form

  const [passo, setPasso] = useState(1)
  const [obiettivo, setObiettivo] = useState<Obiettivo | ''>('')
  const [zone, setZone] = useState<string[]>([f.zonaTutta])
  const [rubriche, setRubriche] = useState<string[]>([])
  // raggio attorno a un comune (passo 2 con cartina, 26.10.2026)
  const [modo, setModo] = useState<'raggio' | 'zone'>('raggio')
  const [centro, setCentro] = useState<Centro | null>(null)
  const [km, setKm] = useState(25)
  const [dal, setDal] = useState('')
  const [al, setAl] = useState('')
  const [budget, setBudget] = useState('')
  const [nonSo, setNonSo] = useState(false)
  const [nome, setNome] = useState('')
  const [azienda, setAzienda] = useState('')
  const [email, setEmail] = useState('')
  const [tel, setTel] = useState('')
  const [msg, setMsg] = useState('')
  const [hp, setHp] = useState('') // campo esca per i bot: le persone non lo vedono

  const [errore, setErrore] = useState('')
  const [erroreInvio, setErroreInvio] = useState(false)
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  // Verifica anti-bot Cloudflare (29.10.2026), solo all'ultimo passo: il gestionale la esige
  const [scuro, setScuro] = useState(false)
  const ts = useTurnstile(lang, passo === MAX && !sent, scuro ? 'dark' : 'light')

  const inizio = useRef<number>(0)
  const modulo = useRef<HTMLDivElement>(null)
  const fatto = useRef<HTMLDivElement>(null)
  const avanzaTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    inizio.current = Date.now()
    setScuro(document.documentElement.getAttribute('data-theme') === 'dark')
    return () => { if (avanzaTimer.current) clearTimeout(avanzaTimer.current) }
  }, [])

  // Al cambio di passo il fuoco va al primo campo, solo se l'utente sta già usando il modulo
  const primoCambio = useRef(true)
  useEffect(() => {
    if (primoCambio.current) { primoCambio.current = false; return }
    const box = modulo.current
    if (!box) return
    const attivo = document.activeElement
    if (attivo && box.contains(attivo)) {
      // al passo 2 il fuoco va su «Per raggio», non sul campo CAP: niente tastiera che si apre da sola
      const primo = box.querySelector<HTMLElement>(passo === 2 ? `.ppasso[data-passo="2"] .pseg button` : `.ppasso[data-passo="${passo}"] input`)
      primo?.focus()
    }
  }, [passo])

  useEffect(() => { if (sent) fatto.current?.focus() }, [sent])

  // ---------- proposta consigliata ----------
  // budget contiene sempre il valore italiano (budget[].v è uguale nelle 4 lingue)
  const grande = /1'500 a 5'000|oltre/.test(budget)
  const piccolo = /fino a 500/.test(budget)
  const vociDi = (ff: typeof f): [string, string][] => {
    const voci: [string, string][] = []
    if (obiettivo === 'evento') {
      voci.push(...ff.voci.evento)
      if (!piccolo) voci.push(ff.voci.eventoNewsletter)
      if (grande) voci.push(ff.voci.eventoPartner)
    } else if (obiettivo === 'prodotto') {
      voci.push(...ff.voci.prodotto)
      if (grande) voci.push(ff.voci.prodottoNewsletter)
    } else if (obiettivo === 'personale') {
      voci.push(...(LAVORO_PUBBLICO ? ff.voci.personale : ff.voci.personaleSenzaBacheca))
    } else if (obiettivo === 'marca' || obiettivo === 'apertura' || obiettivo === 'giubileo') {
      // apertura e giubileo: stessa proposta di «far conoscere l'azienda» (articolo, banner, social)
      voci.push(...ff.voci.marca)
      if (!piccolo) voci.push(ff.voci.marcaSocial)
    }
    return voci
  }
  const voci = vociDi(f)
  const perRaggio = modo === 'raggio' && !!centro
  const doveTxt = perRaggio ? f.mappa.raggio(`${centro!.cap} ${centro!.nome}`, km) : zone.length ? zone.join(', ') : f.zonaTutta
  const cosaTxt = rubriche.length ? rubriche.join(', ') : f.prop.tutteRubriche
  const fmtIn = (v: string, locale: string) =>
    v ? new Date(v + 'T12:00:00').toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' }) : ''
  const fmtData = (v: string) => fmtIn(v, t.locale)
  const dalTxt = fmtData(dal) || f.prop.daDefinire
  const budgetScelto = f.budget.find(b => b.v === budget)
  const budgetTxt = nonSo || !budgetScelto ? f.prop.daConsigliare : `${budgetScelto.t} ${f.chf}`

  // ---------- scelte ----------
  function scegliObiettivo(v: Obiettivo) {
    setObiettivo(v)
    setErrore('')
    if (avanzaTimer.current) clearTimeout(avanzaTimer.current)
    // Come nella simulazione: scelto l'obiettivo si passa da soli al passo 2,
    // tranne «Trovare personale» che mostra prima l'aiuto sulla Bacheca Lavoro.
    if (v !== 'personale') avanzaTimer.current = setTimeout(() => setPasso(p => (p === 1 ? 2 : p)), 180)
  }

  function cambiaZona(v: string, on: boolean) {
    setZone(prev => {
      if (!on) return prev.filter(x => x !== v)
      if (v === f.zonaTutta) return prev.filter(x => x === f.zonaItalia).concat(v)
      if (v === f.zonaItalia) return [...prev, v]
      return prev.filter(x => x !== f.zonaTutta).concat(v)
    })
  }

  function cambiaRubrica(v: string, on: boolean) {
    setRubriche(prev => (on ? [...prev, v] : prev.filter(x => x !== v)))
  }

  function valido(n: number): string {
    if (n === 1 && !obiettivo) return f.errObiettivo
    if (n === 3 && !budget && !nonSo) return f.errBudget
    if (n === 4) {
      if (!nome.trim()) return f.errNome
      if (!RE_EMAIL.test(email.trim())) return f.errEmail
    }
    return ''
  }

  function vai(n: number) {
    if (avanzaTimer.current) clearTimeout(avanzaTimer.current)
    setErrore('')
    setErroreInvio(false)
    setPasso(n)
  }

  function avanti() {
    const m = valido(passo)
    if (m) { setErrore(m); return }
    vai(passo + 1)
  }

  // ---------- invio (stesso endpoint e stesso formato di prima) ----------
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (passo < MAX) { avanti(); return }
    const m = valido(4)
    if (m) { setErrore(m); return }
    setErrore('')

    // Email interna: etichette e valori in italiano, qualunque sia la lingua della pagina
    const E = fIt.email_
    const inIt = (scelte: string[], lista: string[], listaIt: string[]) =>
      scelte.map(x => listaIt[lista.indexOf(x)] ?? x)
    const fmtIt = (v: string) => fmtIn(v, TESTI_PUBB.it.locale)
    const vociIt = vociDi(fIt)
    const obiettivoTxt = fIt.obiettivi.find(o => o.v === obiettivo)?.t || ''
    const doveIt = perRaggio ? fIt.mappa.raggio(`${centro!.cap} ${centro!.nome}`, km) : zone.length ? inIt(zone, f.zone, fIt.zone).join(', ') : fIt.zonaTutta
    const cosaIt = rubriche.length ? inIt(rubriche, f.rubricheScelta, fIt.rubricheScelta).join(', ') : fIt.prop.tutteRubriche
    const dati = [
      `Lingua: ${lang}`,
      `${E.obiettivo}: ${obiettivoTxt}`,
      `${E.zone}: ${doveIt}`,
      `${E.rubriche}: ${cosaIt}`,
      tel.trim() ? `${E.telefono}: ${tel.trim()}` : null,
      al ? `${E.al}: ${fmtIt(al)}` : null,
    ].filter(Boolean).join('\n')
    const proposta = [`${E.proposta}:`, ...vociIt.map(v => `- ${v[0]}: ${v[1]}`)].join('\n')
    const righe = [dati, proposta, msg.trim() ? `${E.noteCliente}:\n${msg.trim()}` : null].filter(Boolean) as string[]
    const campi = [
      { label: E.nome, value: nome.trim() },
      { label: E.azienda, value: azienda.trim() },
      { label: E.email, value: email.trim() },
      { label: E.formato, value: vociIt.map(v => v[0]).join(', ') },
      { label: E.dal, value: dal ? fmtIt(dal) : '' },
      { label: E.budget, value: nonSo || !budget ? fIt.prop.daConsigliare : budget },
      { label: E.messaggio, value: righe.join('\n\n') },
    ]

    setSending(true)
    setErroreInvio(false)
    try {
      const r = await fetch(`${ADMIN}/api/pubblico/form`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipo: 'pubblicita', lang, replyTo: email.trim(), pagina: 'Pubblicità', campi,
          // controlli antispam già previsti dall'API: campo esca e tempo di compilazione
          hp: hp || undefined,
          ms: inizio.current ? Date.now() - inizio.current : undefined,
          captcha: ts.token,
        }),
      })
      if (!r.ok) throw new Error()
      setSent(true)
    } catch {
      setErroreInvio(true)
      ts.reset()
    } finally {
      setSending(false)
    }
  }

  const primoNome = nome.trim().split(/\s+/)[0] || ''

  return (
    <div className={premium ? 'pmodulo pmodulo--premium' : 'pmodulo'} ref={modulo}>
      {sent ? (
        <div className="pfatto" role="status" tabIndex={-1} ref={fatto}>
          <span className="pspunta" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
          </span>
          <h3>{f.fattoT}</h3>
          <p>{f.fattoTesto(primoNome, email.trim())}</p>
          <ol className="pdopo">
            {f.dopo.map(d => <li key={d.b}><b>{d.b}</b> {d.t}</li>)}
          </ol>
        </div>
      ) : (
        <>
          <div className="ppassi-testa" aria-hidden="true">
            <span>{f.passo(passo, MAX)}</span>
            <span>{f.nomiPassi[passo - 1]}</span>
          </div>
          <div
            className="pavanzamento" role="progressbar" aria-valuemin={1} aria-valuemax={MAX} aria-valuenow={passo}
            aria-valuetext={`${f.passo(passo, MAX)}: ${f.nomiPassi[passo - 1]}`}
          >
            <i style={{ width: `${(passo / MAX) * 100}%` }} />
          </div>

          <form onSubmit={submit} noValidate>
            {/* campo esca antispam, nascosto alle persone */}
            <div className="pesca" aria-hidden="true">
              <label>Sito web<input type="text" name="sito_web" tabIndex={-1} autoComplete="off" value={hp} onChange={e => setHp(e.target.value)} /></label>
            </div>

            {/* 1. obiettivo */}
            <fieldset className="ppasso" data-passo="1" hidden={passo !== 1}>
              <legend className="pdomanda">{f.d1}</legend>
              <div className="popzioni">
                {f.obiettivi.map(o => (
                  <label className="popz" key={o.v}>
                    <input type="radio" name="obiettivo" value={o.v} checked={obiettivo === o.v} onChange={() => scegliObiettivo(o.v)} />
                    <span>
                      {premium && (
                        <i className="popz-icona" aria-hidden="true">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={ICONE_OBIETTIVI[o.v]} /></svg>
                        </i>
                      )}
                      <b>{o.t}</b><small>{o.s}</small>
                    </span>
                  </label>
                ))}
              </div>
              {obiettivo === 'personale' && (
                <p className="paiuto">
                  {LAVORO_PUBBLICO ? (
                    <>{f.aiutoPersonalePrima}<a href={`${PREF_LAVORO[lang]}/lavoro/pubblica`}><b>{f.aiutoPersonaleLink}</b></a>{f.aiutoPersonaleDopo}</>
                  ) : f.aiutoPersonaleSenzaLink}
                </p>
              )}
            </fieldset>

            {/* 2. pubblico */}
            <fieldset className="ppasso" data-passo="2" hidden={passo !== 2}>
              <legend className="pdomanda">{f.d2}</legend>
              <PubblicoMappa idp={idp} lingua={lang} visibile={passo === 2} f={f} zone={zone} setZone={setZone} cambiaZona={cambiaZona} rubriche={rubriche} cambiaRubrica={cambiaRubrica}
                modo={modo} setModo={setModo} centro={centro} setCentro={setCentro} km={km} setKm={setKm} />
            </fieldset>

            {/* 3. periodo e budget */}
            <fieldset className="ppasso" data-passo="3" hidden={passo !== 3}>
              <legend className="pdomanda">{f.d3}</legend>
              <div className="pcampi">
                <div className="pcampo">
                  <label htmlFor={`${idp}pb-dal`}>{f.dal}</label>
                  <input id={`${idp}pb-dal`} type="date" value={dal} onChange={e => setDal(e.target.value)} />
                </div>
                <div className="pcampo">
                  <label htmlFor={`${idp}pb-al`}>{f.al}</label>
                  <input id={`${idp}pb-al`} type="date" value={al} min={dal || undefined} onChange={e => setAl(e.target.value)} />
                </div>
              </div>
              <p className="psotto" id={`${idp}pz-budget`}>{f.budgetT}</p>
              <div className="popzioni popzioni--quattro" role="radiogroup" aria-labelledby={`${idp}pz-budget`}>
                {f.budget.map(b => (
                  <label className="popz popz--piccola" key={b.v}>
                    <input type="radio" name="budget" value={b.v} checked={budget === b.v} onChange={() => { setBudget(b.v); setNonSo(false); setErrore('') }} />
                    <span><b>{b.t}</b><small>{f.chf}</small></span>
                  </label>
                ))}
              </div>
              <label className="popz-riga">
                <input type="checkbox" checked={nonSo} onChange={e => { setNonSo(e.target.checked); if (e.target.checked) setBudget(''); setErrore('') }} />
                {f.nonSo}
              </label>
            </fieldset>

            {/* 4. proposta e contatto */}
            <fieldset className="ppasso" data-passo="4" hidden={passo !== 4}>
              <legend className="pdomanda">{f.d4}</legend>
              <div className="pproposta">
                <div className="pprop-testa">
                  <span>{f.prop.pubblico}</span><b>{doveTxt} · {cosaTxt}</b>
                  <span>{f.prop.inizio}</span><b>{dalTxt}</b>
                  <span>{f.prop.budget}</span><b>{budgetTxt}</b>
                </div>
                <ul className="pprop-voci">
                  {voci.map(v => <li key={v[0]}><b>{v[0]}</b><span>{v[1]}</span></li>)}
                </ul>
                <p className="pprop-nota">{f.prop.nota}</p>
              </div>
              <p className="psotto">{f.aChi}</p>
              <div className="pcampi">
                <div className="pcampo">
                  <label htmlFor={`${idp}pb-nome`}>{f.nome}</label>
                  <input id={`${idp}pb-nome`} autoComplete="name" placeholder={f.nomePh} value={nome} onChange={e => setNome(e.target.value)} required />
                </div>
                <div className="pcampo">
                  <label htmlFor={`${idp}pb-azienda`}>{f.azienda}</label>
                  <input id={`${idp}pb-azienda`} autoComplete="organization" placeholder={f.aziendaPh} value={azienda} onChange={e => setAzienda(e.target.value)} />
                </div>
                <div className="pcampo">
                  <label htmlFor={`${idp}pb-email`}>{f.email}</label>
                  <input id={`${idp}pb-email`} type="email" inputMode="email" autoComplete="email" placeholder={f.emailPh} value={email} onChange={e => setEmail(e.target.value)} required />
                </div>
                <div className="pcampo">
                  <label htmlFor={`${idp}pb-tel`}>{f.tel}</label>
                  <input id={`${idp}pb-tel`} type="tel" autoComplete="tel" placeholder={f.telPh} value={tel} onChange={e => setTel(e.target.value)} />
                </div>
                <div className="pcampo pcampo--largo">
                  <label htmlFor={`${idp}pb-msg`}>{f.msg}</label>
                  <textarea id={`${idp}pb-msg`} placeholder={f.msgPh} value={msg} onChange={e => setMsg(e.target.value)} />
                </div>
              </div>
              {passo === MAX && <div ref={ts.ref} className="pverifica" style={{ marginTop: 16, minHeight: 65 }} />}
            </fieldset>

            {errore && <p className="perrore" role="alert">{errore}</p>}
            {erroreInvio && (
              <p className="perrore" role="alert">
                {f.errInvio} <a href={`mailto:${MAIL}`}>{f.errInvioScrivi}</a>.
              </p>
            )}

            {premium ? (
              <>
                <div className="pnavi pnavi--premium">
                  {passo > 1 && (
                    <button className="pbtn2 pindietro" type="button" onClick={() => vai(passo - 1)} aria-label={f.indietro}>
                      <Freccia d="M15 6l-6 6 6 6" />
                    </button>
                  )}
                  {passo < MAX
                    ? <button className="pbtn" type="button" onClick={avanti}>{t.ctaHero.avantiVerso} {f.nomiPassi[passo]}<Freccia d="M5 12h14M13 6l6 6-6 6" /></button>
                    : <button className="pbtn" type="submit" disabled={sending || !ts.token}>{sending ? f.invio : f.invia}{!sending && <Freccia d="M5 12h14M13 6l6 6-6 6" />}</button>}
                </div>
                <p className="pgaranzia">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
                  {t.ctaHero.gratis}
                </p>
              </>
            ) : (
              <div className="pnavi">
                {passo > 1 && <button className="pbtn2" type="button" onClick={() => vai(passo - 1)}>{f.indietro}</button>}
                {passo < MAX
                  ? <button className="pbtn" type="button" onClick={avanti}>{f.avanti}</button>
                  : <button className="pbtn" type="submit" disabled={sending || !ts.token}>{sending ? f.invio : f.invia}</button>}
              </div>
            )}
          </form>
        </>
      )}
    </div>
  )
}
