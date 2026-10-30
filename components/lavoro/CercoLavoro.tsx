'use client'
// «Cerco lavoro» (/lavoro/cerco) con la stessa struttura delle offerte (variante B, Cirano 30.10.2026):
// testata chiara con ricerca e riquadro «Pubblica il tuo profilo gratis», barra dei filtri, profili su
// due colonne con presentazione, grado, lingue, settore e «Scrivi a ...», settori nella colonna destra. I dati sono gli annunci
// community di tipo lavoro (offro_cerco = cerco); il dettaglio e il contatto restano quelli di
// components/community/Annunci.tsx (?id=).
import { useCallback, useEffect, useState } from 'react'
import type { Lang } from '@/lib/i18n'
import { api, dataBreve, CANTONI } from '@/lib/community'
import { TC } from '@/lib/community-testi'
import type { Annuncio } from '@/components/community/Annunci'
import { TLL, TestataLavoro, RicercaLavoro, RiquadroPubblica, BarraFiltri, FiltroPillola, ColonneLavoro, SettoriColonna } from '@/components/lavoro/LayoutLavoro'
import { TL } from '@/lib/lavoro'

const COLORI = ['#0a7343', '#1f4e79', '#b45309', '#7c3aed', '#be185d', '#0369a1', '#4d7c0f']
const colore = (s: string) => COLORI[[...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % COLORI.length]
const nomeBreve = (n?: string | null) => {
  const p = (n || '').trim().split(/\s+/).filter(Boolean)
  return p.length ? (p.length > 1 ? `${p[0]} ${p[p.length - 1][0].toUpperCase()}.` : p[0]) : ''
}
const iniziali = (n?: string | null) => (n || '?').trim().split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0].toUpperCase()).join('') || '?'
const GARANZIE: Record<Lang, string[]> = {
  it: ['Gratis', 'Contatto privato', 'Annuncio in pochi minuti'],
  de: ['Kostenlos', 'Privater Kontakt', 'Inserat in wenigen Minuten'],
  fr: ['Gratuit', 'Contact privé', 'Annonce en quelques minutes'],
  en: ['Free', 'Private contact', 'Listing in a few minutes'],
}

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
    <div className="pb-16">
      <TestataLavoro lang={lang} attiva="cerco" occhiello={(TL[lang] || TL.it).titolo} titolo={tt.titolo} intro={tt.intro} garanzie={GARANZIE[lang]}
        ricerca={<RicercaLavoro valore={q} onCambia={setQ} segnaposto={t.cercaPh} onInvio={() => carica(0)} bottone={l.cerca}
          luogo={{ etichetta: l.cantone, valore: regione, onCambia: setRegione, tutte: l.tutta, opzioni: cantoni }} />}
        riquadro={<RiquadroPubblica titolo={l.fasciaCerco.titolo} punti={[l.fasciaCerco.sotto]} cta={l.fasciaCerco.cta} onClick={onPubblica} />} />

      <BarraFiltri destra={<>
        {attivi && <button type="button" onClick={azzera} className="font-sans text-[14px] text-primary underline underline-offset-2 whitespace-nowrap">{l.azzera}</button>}
        <p className="font-cooper font-bold text-[15px] text-ink whitespace-nowrap" aria-live="polite">{l.profili(totale)}</p>
      </>}>
        <FiltroPillola etichetta={l.cantone} valore={regione} onCambia={setRegione} tutte={l.tutta} opzioni={cantoni} />
        <FiltroPillola etichetta={l.settore} valore={categoria} onCambia={setCategoria} tutte={l.tuttiSettori} opzioni={categorie} />
      </BarraFiltri>

      <ColonneLavoro destra={<>
        <div className="hidden lg:block"><SettoriColonna etichetta={l.settore} valore={categoria} onCambia={setCategoria} tutti={l.tuttiSettori} opzioni={categorie} /></div>
        <p className="font-sans text-[13px] leading-5 text-meta border-l-[3px] border-[#0a7343] pl-3">{t.sicurezza}</p>
      </>}>
        {!attivo && <div className="rounded-xl border border-line bg-card p-4 mb-5 font-sans text-[15px] text-corpo">{t.inArrivo}</div>}
        {righe === null ? <p className="text-meta">{t.caricamento}</p>
          : righe.length === 0 ? (
            <div className="rounded-2xl border border-line bg-card px-5 py-8 text-center">
              <p className="font-cooper font-semibold text-ink text-[19px]">{errore ? t.errGen : t.nessuno}</p>
              <button type="button" onClick={onPubblica} className="mt-4 inline-flex rounded-full bg-ink px-5 py-2.5 font-cooper font-bold text-[14px] text-page">{l.fasciaCerco.cta}</button>
            </div>
          ) : (
            <>
              <ul className="grid gap-4 md:grid-cols-2">
                {righe.map(a => <li key={a.id} className="flex"><Profilo a={a} lang={lang} onApri={onApri} /></li>)}
              </ul>
              {righe.length < totale && <div className="text-center mt-8"><button type="button" onClick={() => carica(pagina + 1)} className="inline-flex items-center justify-center rounded-full border border-line px-5 py-2.5 font-cooper font-semibold text-[14px] text-ink hover:border-primary hover:text-primary">{t.altri}</button></div>}
            </>
          )}
      </ColonneLavoro>
    </div>
  )
}

function Profilo({ a, lang, onApri }: { a: Annuncio; lang: Lang; onApri: (id: string) => void }) {
  const t = TC[lang] || TC.it
  const l = TLL[lang]
  const d = a.dettagli || {}
  const nome = nomeBreve(a.autore)
  const luogo = [a.localita ? a.localita[0].toUpperCase() + a.localita.slice(1) : null, a.regione].filter(Boolean).join(', ')
  const settore = t.tipi.lavoro.categorie[a.categoria as keyof typeof t.tipi.lavoro.categorie] || a.categoria
  const box = [
    d.percentuale ? [l.grado, String(d.percentuale)] : null,
    d.lingue ? [l.lingue, String(d.lingue)] : null,
    settore ? [l.settoreBreve, settore] : null,
  ].filter(Boolean) as [string, string][]
  return (
    <article className="group relative flex w-full flex-col rounded-[18px] border border-line bg-card p-5 transition hover:border-ink hover:shadow-[0_10px_30px_rgba(20,16,10,.10)]">
      <div className="flex items-center gap-3.5">
        <span aria-hidden className="grid h-14 w-14 flex-none place-items-center rounded-full font-sans text-[18px] font-bold text-white" style={{ background: colore(a.autore || a.id) }}>{iniziali(a.autore)}</span>
        <div className="min-w-0">
          <h2 className="font-cooper font-bold text-ink text-[18px] leading-tight">
            <button type="button" onClick={() => onApri(a.id)} className="text-left after:absolute after:inset-0 after:rounded-[18px] after:content-[''] group-hover:text-primary transition-colors">{a.titolo}</button>
          </h2>
          <p className="font-sans text-[14px] text-corpo truncate">{[nome, luogo].filter(Boolean).join(' · ')}</p>
        </div>
      </div>
      {a.descrizione && <p className="mt-3.5 font-sans text-[14.5px] leading-[1.5] text-corpo line-clamp-3">{a.descrizione}</p>}
      {box.length > 0 && (
        <dl className={`mt-3.5 grid gap-2 rounded-xl bg-line/30 p-3 ${box.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
          {box.map(([k, v]) => (
            <div key={k} className="min-w-0">
              <dt className="font-cooper font-bold text-[10.5px] tracking-[.1em] uppercase text-meta">{k}</dt>
              <dd className="m-0 font-sans text-[14px] font-semibold text-ink truncate">{v}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="mt-auto pt-4 flex items-center justify-between gap-3">
        <span className="font-sans text-[12.5px] text-meta">{dataBreve(a.pubblicato_at, lang)}</span>
        <span aria-hidden className="inline-flex items-center whitespace-nowrap rounded-full bg-ink px-4 py-2.5 font-cooper font-bold text-[14px] leading-none text-page">
          {nome ? l.scriviA(nome.split(' ')[0]) : l.scrivi}
        </span>
      </div>
    </article>
  )
}
