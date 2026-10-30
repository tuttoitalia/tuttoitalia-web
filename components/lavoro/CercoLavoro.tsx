'use client'
// «Cerco lavoro» (/lavoro/cerco) nello stile della bacheca offerte (variante B2, Cirano 30.10.2026):
// barra con ricerca, tipo di annuncio, cantone e «Inserisci annuncio», settori a schede, filtri a
// sinistra e profili a schede su tre colonne. I dati sono gli annunci community di tipo lavoro
// (offro_cerco = cerco); il dettaglio e il contatto restano quelli di components/community/Annunci.tsx (?id=).
import { useCallback, useEffect, useState } from 'react'
import type { Lang } from '@/lib/i18n'
import { api, dataBreve, CANTONI } from '@/lib/community'
import { TC } from '@/lib/community-testi'
import type { Annuncio } from '@/components/community/Annunci'
import { TLL, PaginaAnnunci, BarraAnnunci, IntestazioneAnnunci, ColonneAnnunci, TipoAnnuncio, GruppoScelte, SchedaAnnuncio, GrigliaAnnunci, InvitoInserisci, fondoDa } from '@/components/lavoro/LayoutLavoro'

const COLORI = ['#0a7343', '#1f4e79', '#b45309', '#7c3aed', '#be185d', '#0369a1', '#4d7c0f']
const colore = (s: string) => COLORI[[...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % COLORI.length]
const nomeBreve = (n?: string | null) => {
  const p = (n || '').trim().split(/\s+/).filter(Boolean)
  return p.length ? (p.length > 1 ? `${p[0]} ${p[p.length - 1][0].toUpperCase()}.` : p[0]) : ''
}
const iniziali = (n?: string | null) => (n || '?').trim().split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0].toUpperCase()).join('') || '?'

export default function CercoLavoro({ lang, onApri, onPubblica }: { lang: Lang; onApri: (id: string) => void; onPubblica: () => void }) {
  const t = TC[lang] || TC.it
  const l = TLL[lang]
  const tt = t.tipi.lavoro
  const [q, setQ] = useState(''); const [regione, setRegione] = useState(''); const [categoria, setCategoria] = useState('')
  const [righe, setRighe] = useState<Annuncio[] | null>(null); const [totale, setTotale] = useState(0); const [pagina, setPagina] = useState(0)
  const [attivo, setAttivo] = useState(true); const [errore, setErrore] = useState(false)

  const carica = useCallback(async (pag: number) => {
    const p = new URLSearchParams({ tipo: 'lavoro', pagina: String(pag) })
    if (q.trim()) p.set('q', q.trim()); if (categoria) p.set('categoria', categoria); if (regione) p.set('regione', regione)
    try {
      const r = await api(`annunci?${p}`)
      const spento = r.dati.attivo === false || r.status === 404 || r.status === 503
      if (spento) setAttivo(false)
      const nuovi: Annuncio[] = r.dati.annunci || []
      setRighe(prev => (pag === 0 ? nuovi : [...(prev || []), ...nuovi]))
      setTotale(r.dati.totale || 0); setPagina(pag); setErrore(!r.ok && !spento)
    } catch { setErrore(true); setRighe(prev => prev || []) }
  }, [q, categoria, regione])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { carica(0) }, [categoria, regione])
  const attivi = !!(q || regione || categoria)

  const categorie = Object.entries(tt.categorie) as [string, string][]
  const cantoni = CANTONI.map(c => [c, c] as [string, string])
  const azzera = () => { setQ(''); setRegione(''); setCategoria(''); setTimeout(() => carica(0), 0) }

  return (
    <PaginaAnnunci>
      <BarraAnnunci lang={lang} attiva="cerco" q={q} onQ={setQ} onInvio={() => carica(0)}
        luogo={{ valore: regione, onCambia: setRegione, opzioni: cantoni }} inserisci={{ onClick: onPubblica }}
        settori={{ valore: categoria, onCambia: setCategoria, opzioni: categorie }} />

      <IntestazioneAnnunci lang={lang} attiva="cerco" luogo={regione || l.tutta} titolo={l.h1Cerco} conteggio={l.profili(totale)}
        azioni={attivi ? <button type="button" onClick={azzera} className="px-1 font-sans text-[14px] text-primary underline underline-offset-2">{l.azzera}</button> : undefined} />

      <ColonneAnnunci lang={lang} attivi={regione ? 1 : 0}
        filtri={<>
          <TipoAnnuncio lang={lang} attiva="cerco" />
          <GruppoScelte titolo={l.cantone} valore={regione} onCambia={setRegione} opzioni={cantoni} tutte={l.tutta} />
        </>}
        sotto={<p className="px-1 font-sans text-[13px] leading-5 text-meta border-l-[3px] border-[#0a7343] pl-3">{t.sicurezza}</p>}>
        <p className="mb-4 font-sans text-[15px] leading-6 text-corpo max-w-[760px]">{tt.intro}</p>
        {!attivo && <div className="rounded-xl border border-line bg-card p-4 mb-5 font-sans text-[15px] text-corpo">{t.inArrivo}</div>}
        {righe === null ? <p className="text-meta">{t.caricamento}</p>
          : righe.length === 0 ? (
            <div className="rounded-2xl border border-line bg-card px-5 py-8 text-center">
              <p className="font-cooper font-semibold text-ink text-[19px]">{errore ? t.errGen : t.nessuno}</p>
              <button type="button" onClick={onPubblica} className="mt-4 inline-flex rounded-full bg-ink px-5 py-2.5 font-cooper font-bold text-[14px] text-page">{l.fasciaCerco.cta}</button>
            </div>
          ) : (
            <>
              <GrigliaAnnunci>
                {righe.map(a => <li key={a.id} className="flex"><Profilo a={a} lang={lang} onApri={onApri} /></li>)}
              </GrigliaAnnunci>
              {righe.length < totale && <div className="text-center mt-8"><button type="button" onClick={() => carica(pagina + 1)} className="inline-flex items-center justify-center rounded-full border border-line bg-card px-5 py-2.5 font-cooper font-semibold text-[14px] text-ink hover:border-primary hover:text-primary">{t.altri}</button></div>}
            </>
          )}
        <div className="mt-6"><InvitoInserisci lang={lang} onClick={onPubblica} /></div>
      </ColonneAnnunci>
    </PaginaAnnunci>
  )
}

function Profilo({ a, lang, onApri }: { a: Annuncio; lang: Lang; onApri: (id: string) => void }) {
  const t = TC[lang] || TC.it
  const d = a.dettagli || {}
  const nome = nomeBreve(a.autore)
  const luogo = [a.localita ? a.localita[0].toUpperCase() + a.localita.slice(1) : null, a.regione].filter(Boolean).join(', ')
  const settore = t.tipi.lavoro.categorie[a.categoria as keyof typeof t.tipi.lavoro.categorie] || a.categoria
  // Riga verde: grado e lingue (come il prezzo nei siti di annunci), altrimenti il settore.
  const riga = [d.percentuale ? String(d.percentuale) : null, d.lingue ? String(d.lingue) : null].filter(Boolean).join(' · ') || settore
  return (
    <SchedaAnnuncio titolo={a.titolo} onApri={() => onApri(a.id)} fondo={fondoDa(a.autore || a.id)}
      figura={<span aria-hidden className="grid h-[74px] w-[74px] place-items-center rounded-full font-sans text-[24px] font-bold text-white shadow-[0_4px_14px_rgba(0,0,0,.12)]" style={{ background: colore(a.autore || a.id) }}>{iniziali(a.autore)}</span>}
      riga={riga} chi={[nome, riga === settore ? null : settore].filter(Boolean).join(' · ')} luogo={luogo} quando={dataBreve(a.pubblicato_at, lang)} />
  )
}
