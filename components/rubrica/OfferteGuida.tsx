'use client'
// Pagina «Mehr Infos» delle offerte della guida «tuttoItalia in tavola» (Cirano, 10.12.2026, soluzione B:
// nero premium con i vantaggi numerati, foto vere di tuttoItalia e anteprime). Dalla pagina di iscrizione
// i bottoni portano qui; solo «Jetzt buchen» in fondo apre il pagamento Stripe.
// Dati: my.tuttoitalia.ch/api/pubblico/guida con il token opaco ?t=.
import { useEffect, useState } from 'react'
import type { Lingua } from './IscrizioneGuida'

type Codice = 'evidenza' | 'social' | 'articolo'
type Locale = { nome: string; indirizzo: string | null; cap: string | null; citta: string | null; categoria: string | null; foto: string[]; stato: string }

const API = 'https://my.tuttoitalia.ch/api/pubblico/guida'
export const ISCRIZIONE: Record<Lingua, string> = { it: '/guida-ristoranti/iscrizione', de: '/de/restaurantfuehrer/eintrag', fr: '/fr/guide-restaurants/inscription', en: '/en/restaurant-guide/listing' }
const R = '#CE2B37', ORO = '#B8892B'
const F = '/img/guida-offerte/'

const T: Record<Lingua, Record<string, any>> = {
  it: {
    sopra: 'Più visibilità', titolo: 'Il vostro locale davanti a 95’000 lettrici e lettori',
    cifre: [['95’000', 'lettrici e lettori al mese'], ['23', 'anni in Svizzera'], ['4', 'lingue']],
    v1: 'In cima alla guida', v2: 'Post su Instagram e Facebook', v3: 'Segnalazione nella newsletter', v4: 'Articolo in 4 lingue',
    evid: 'IN EVIDENZA', inCima: (c: string) => `In cima alla guida ${c}`, post: (n: string, c: string) => `Nuovo nella nostra guida «tuttoItalia in tavola»: ${n}${c ? ` a ${c}` : ''}.`,
    nl: 'Newsletter tuttoItalia', nuovo: 'NUOVO NELLA GUIDA', gastro: 'GASTRONOMIA', art: (n: string) => `${n}: la cucina italiana di casa`,
    stand: 'Hallenstadion, Samsung Hall, Palais des Congrès: tuttoItalia c’è.', prenota: 'Prenota ora', scegli: 'Prenota ora', unaTantum: 'una tantum, 12 mesi', consigliata: 'CONSIGLIATA',
    attendi: 'Un momento…', errore: 'Qualcosa non ha funzionato. Riprovate o scriveteci.', torna: 'Torna alla scheda', nonValido: 'Questo link non è più valido.',
    offerte: {
      evidenza: { nome: 'In evidenza', voci: ['In cima alla guida della vostra città per 12 mesi', 'Etichetta «In evidenza» e foto grandi'] },
      social: { nome: 'Evidenza + social', voci: ['Tutto di «In evidenza»', 'Post su Facebook e Instagram di tuttoItalia', 'Segnalazione nella nostra newsletter'] },
      articolo: { nome: 'Articolo in 4 lingue', voci: ['Tutto di «Evidenza + social»', 'Articolo della redazione in italiano, tedesco, francese e inglese'] },
    },
  },
  de: {
    sopra: 'Mehr Sichtbarkeit', titolo: 'Ihr Lokal vor 95’000 Leserinnen und Lesern',
    cifre: [['95’000', 'Leserinnen und Leser im Monat'], ['23', 'Jahre in der Schweiz'], ['4', 'Sprachen']],
    v1: 'Ganz oben im Führer', v2: 'Post auf Instagram und Facebook', v3: 'Hinweis im Newsletter', v4: 'Artikel in 4 Sprachen',
    evid: 'HERVORGEHOBEN', inCima: (c: string) => `Zuoberst im Führer ${c}`, post: (n: string, c: string) => `Neu in unserem Führer «tuttoItalia in tavola»: ${n}${c ? ` in ${c}` : ''}.`,
    nl: 'Newsletter tuttoItalia', nuovo: 'NEU IM FÜHRER', gastro: 'GASTRONOMIE', art: (n: string) => `${n}: italienische Küche mit Herz`,
    stand: 'Hallenstadion, Samsung Hall, Palais des Congrès: tuttoItalia ist dabei.', prenota: 'Jetzt buchen', scegli: 'Jetzt buchen', unaTantum: 'einmalig, 12 Monate', consigliata: 'EMPFOHLEN',
    attendi: 'Einen Moment…', errore: 'Etwas hat nicht geklappt. Bitte versuchen Sie es erneut oder schreiben Sie uns.', torna: 'Zurück zum Profil', nonValido: 'Dieser Link ist nicht mehr gültig.',
    offerte: {
      evidenza: { nome: 'Hervorgehoben', voci: ['12 Monate zuoberst im Führer Ihrer Stadt', 'Label «Hervorgehoben» und grosse Fotos'] },
      social: { nome: 'Hervorgehoben + Social Media', voci: ['Alles von «Hervorgehoben»', 'Post auf Facebook und Instagram von tuttoItalia', 'Hinweis in unserem Newsletter'] },
      articolo: { nome: 'Artikel in 4 Sprachen', voci: ['Alles von «Hervorgehoben + Social Media»', 'Redaktioneller Artikel auf Italienisch, Deutsch, Französisch und Englisch'] },
    },
  },
  fr: {
    sopra: 'Plus de visibilité', titolo: 'Votre établissement devant 95’000 lectrices et lecteurs',
    cifre: [['95’000', 'lectrices et lecteurs par mois'], ['23', 'ans en Suisse'], ['4', 'langues']],
    v1: 'En tête du guide', v2: 'Publication sur Instagram et Facebook', v3: 'Mention dans la newsletter', v4: 'Article en 4 langues',
    evid: 'EN VEDETTE', inCima: (c: string) => `En tête du guide ${c}`, post: (n: string, c: string) => `Nouveau dans notre guide « tuttoItalia in tavola » : ${n}${c ? ` à ${c}` : ''}.`,
    nl: 'Newsletter tuttoItalia', nuovo: 'NOUVEAU DANS LE GUIDE', gastro: 'GASTRONOMIE', art: (n: string) => `${n} : la cuisine italienne de tradition`,
    stand: 'Hallenstadion, Samsung Hall, Palais des Congrès : tuttoItalia est là.', prenota: 'Réserver maintenant', scegli: 'Réserver maintenant', unaTantum: 'paiement unique, 12 mois', consigliata: 'RECOMMANDÉ',
    attendi: 'Un instant…', errore: 'Une erreur est survenue. Réessayez ou écrivez-nous.', torna: 'Retour à la fiche', nonValido: 'Ce lien n’est plus valable.',
    offerte: {
      evidenza: { nome: 'En vedette', voci: ['En tête du guide de votre ville pendant 12 mois', 'Étiquette « En vedette » et grandes photos'] },
      social: { nome: 'Vedette + réseaux sociaux', voci: ['Tout « En vedette »', 'Publication sur Facebook et Instagram de tuttoItalia', 'Mention dans notre newsletter'] },
      articolo: { nome: 'Article en 4 langues', voci: ['Tout « Vedette + réseaux sociaux »', 'Article de la rédaction en italien, allemand, français et anglais'] },
    },
  },
  en: {
    sopra: 'More visibility', titolo: 'Your restaurant in front of 95,000 readers',
    cifre: [['95,000', 'readers a month'], ['23', 'years in Switzerland'], ['4', 'languages']],
    v1: 'At the top of the guide', v2: 'Post on Instagram and Facebook', v3: 'Mention in the newsletter', v4: 'Article in 4 languages',
    evid: 'FEATURED', inCima: (c: string) => `At the top of the guide ${c}`, post: (n: string, c: string) => `New in our guide «tuttoItalia in tavola»: ${n}${c ? ` in ${c}` : ''}.`,
    nl: 'tuttoItalia newsletter', nuovo: 'NEW IN THE GUIDE', gastro: 'FOOD', art: (n: string) => `${n}: Italian cooking from the heart`,
    stand: 'Hallenstadion, Samsung Hall, Palais des Congrès: tuttoItalia is there.', prenota: 'Book now', scegli: 'Book now', unaTantum: 'one-off, 12 months', consigliata: 'RECOMMENDED',
    attendi: 'One moment…', errore: 'Something went wrong. Please try again or write to us.', torna: 'Back to the profile', nonValido: 'This link is no longer valid.',
    offerte: {
      evidenza: { nome: 'Featured', voci: ['At the top of your city’s guide for 12 months', '«Featured» label and large photos'] },
      social: { nome: 'Featured + social', voci: ['Everything in «Featured»', 'Post on tuttoItalia’s Facebook and Instagram', 'Mention in our newsletter'] },
      articolo: { nome: 'Article in 4 languages', voci: ['Everything in «Featured + social»', 'Editorial article in Italian, German, French and English'] },
    },
  },
}

// Anteprima del post Instagram, usata anche nella pagina di iscrizione (fascia «Mehr Sichtbarkeit», 10.12.2026).
export function PostInstagram({ lang, nome, citta, foto }: { lang: Lingua; nome: string; citta: string; foto?: string }) {
  const t = T[lang]
  return (
    <div style={{ width: 270, background: '#fff', borderRadius: 32, border: '8px solid #1a1a1a', overflow: 'hidden', color: '#1a1a1a', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px 8px' }}>
        <span style={{ width: 30, height: 30, borderRadius: '50%', background: 'linear-gradient(45deg,#f9ce34,#ee2a7b,#6228d7)', padding: 2, boxSizing: 'border-box', display: 'inline-flex' }}><span style={{ flex: 1, borderRadius: '50%', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: '#0B5132' }}>tI</span></span>
        <b style={{ fontSize: 12 }}>tuttoitalia.ch</b><span style={{ marginLeft: 'auto' }}>···</span>
      </div>
      {foto
        ? <img src={foto} alt="" style={{ width: '100%', height: 254, objectFit: 'cover', display: 'block' }} />
        : <div aria-hidden="true" className="font-cooper" style={{ height: 254, background: '#efe6d6', color: '#8a6a1f', fontSize: 54, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{(nome.trim()[0] || '?').toUpperCase()}</div>}
      <div style={{ padding: '8px 12px 14px', fontSize: 12, lineHeight: '16px' }}><div style={{ fontSize: 18, letterSpacing: 6, marginBottom: 4 }} aria-hidden="true">♡ ◯ ➤</div><b>tuttoitalia.ch</b> {t.post(nome, citta)}</div>
    </div>
  )
}

export const cifreGuida = (lang: Lingua): string[][] => T[lang].cifre

const chf = (c: number) => `CHF ${(c / 100).toLocaleString('de-CH')}.–`

export default function OfferteGuida({ lang }: { lang: Lingua }) {
  const t = T[lang]
  const [token, setToken] = useState('')
  const [l, setL] = useState<Locale | null>(null)
  const [offerte, setOfferte] = useState<{ codice: Codice; prezzo: number }[]>([])
  const [pagamenti, setPagamenti] = useState(false)
  const [caricata, setCaricata] = useState(false)
  const [occupato, setOccupato] = useState<Codice | null>(null)
  const [errore, setErrore] = useState('')

  useEffect(() => {
    const q = new URLSearchParams(location.search)
    const tk = q.get('t') || ''
    setToken(tk)
    if (!tk) { setCaricata(true); return }
    fetch(`${API}?t=${encodeURIComponent(tk)}`).then(r => r.json()).then(d => {
      if (d.locale) { setL(d.locale); setOfferte(d.offerte || []); setPagamenti(!!d.pagamenti) }
    }).catch(() => {}).finally(() => {
      setCaricata(true)
      const o = q.get('o')
      if (o) setTimeout(() => document.getElementById('angebote')?.scrollIntoView({ behavior: 'smooth' }), 0)
    })
  }, [])

  async function paga(codice: Codice) {
    setOccupato(codice); setErrore('')
    try {
      const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: token, azione: 'paga', offerta: codice, lang, ritorno: location.origin + ISCRIZIONE[lang] }) })
      const d = await r.json().catch(() => ({}))
      if (!r.ok || !d.url) throw new Error()
      location.href = d.url
    } catch { setErrore(t.errore); setOccupato(null) }
  }

  if (!caricata) return <div style={{ minHeight: '60vh', background: '#0c0c0c' }} aria-busy="true" />
  if (!l || !pagamenti) return <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><h1 style={{ fontSize: 22 }}>{t.nonValido}</h1></div>

  const nome = l.nome
  const citta = l.citta || ''
  const foto = l.foto?.[0]
  const indirizzo = [l.indirizzo, [l.cap, l.citta].filter(Boolean).join(' ')].filter(Boolean).join(', ')
  const quadro = (h: number, raggio: string) => foto
    ? <img src={foto} alt="" style={{ width: '100%', height: h, objectFit: 'cover', borderRadius: raggio, display: 'block' }} />
    : <div aria-hidden="true" className="font-cooper" style={{ width: '100%', height: h, borderRadius: raggio, background: '#efe6d6', color: '#8a6a1f', fontSize: 54, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{(nome.trim()[0] || '?').toUpperCase()}</div>

  const scheda = (
    <div style={{ background: '#fff', border: `2px solid ${ORO}`, borderRadius: 16, padding: 16, color: '#1a1a1a', maxWidth: 420 }}>
      <span style={{ display: 'inline-block', background: ORO, color: '#fff', fontSize: 11, fontWeight: 700, letterSpacing: 1, padding: '3px 10px', borderRadius: 999, marginBottom: 10 }}>{t.evid}</span>
      {quadro(180, '12px')}
      <div className="font-cooper" style={{ fontSize: 20, fontWeight: 700, marginTop: 10 }}>{nome}</div>
      <div style={{ fontSize: 13, color: '#555' }}>{indirizzo}</div>
      <div style={{ fontSize: 13, color: '#8a6a1f', marginTop: 2 }}>{t.inCima(citta)}</div>
    </div>
  )
  const instagram = <PostInstagram lang={lang} nome={nome} citta={citta} foto={foto} />
  const newsletter = (
    <div style={{ background: '#fff', borderRadius: 14, overflow: 'hidden', color: '#1a1a1a', maxWidth: 420 }}>
      <div style={{ background: '#f4f4f2', padding: '8px 14px', fontSize: 12, color: '#666' }}>{t.nl}</div>
      <div style={{ padding: 14 }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, color: R }}>{t.nuovo}</div>
        <div style={{ display: 'flex', gap: 12, marginTop: 8, alignItems: 'center' }}>
          <div style={{ width: 64, flex: 'none' }}>{quadro(64, '10px')}</div>
          <div><div className="font-cooper" style={{ fontSize: 16, fontWeight: 700 }}>{nome}</div><div style={{ fontSize: 12, color: '#555' }}>{[citta, l.categoria].filter(Boolean).join(' · ')}</div></div>
        </div>
      </div>
    </div>
  )
  const articolo = (
    <div style={{ background: '#fff', borderRadius: 14, overflow: 'hidden', color: '#1a1a1a', maxWidth: 420 }}>
      {quadro(150, '0')}
      <div style={{ padding: '12px 14px 14px' }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, color: R }}>{t.gastro}</div>
        <div className="font-cooper" style={{ fontSize: 18, lineHeight: '23px', fontWeight: 700, marginTop: 4 }}>{t.art(nome)}</div>
        <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>{['IT', 'DE', 'FR', 'EN'].map(x => <span key={x} style={{ fontSize: 11, fontWeight: 700, border: '1px solid #ccc', borderRadius: 6, padding: '1px 6px' }}>{x}</span>)}</div>
      </div>
    </div>
  )
  const vantaggi: [string, string, React.ReactNode][] = [['01', t.v1, scheda], ['02', t.v2, instagram], ['03', t.v3, newsletter], ['04', t.v4, articolo]]

  return (
    <div style={{ background: '#0c0c0c', color: '#fff' }}>
      <style>{CSS}</style>
      <div className="og-largo" style={{ paddingTop: 40 }}>
        <a href={`${ISCRIZIONE[lang]}?t=${encodeURIComponent(token)}`} style={{ color: '#bbb', fontSize: 14, textDecoration: 'none' }}>← {t.torna}</a>
        <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: 1.5, color: R, marginTop: 18, textTransform: 'uppercase' }}>{t.sopra}</div>
        <h1 style={{ fontSize: 'clamp(30px,5vw,48px)', lineHeight: 1.12, fontWeight: 800, margin: '10px 0 0', maxWidth: 760 }}>{t.titolo}</h1>
        <div className="og-collage">
          <img src={`${F}intro-folla.webp`} alt="" />
          <img src={`${F}volantini.webp`} alt="" />
          <img src={`${F}intro-team.webp`} alt="" />
        </div>
        <div className="og-cifre">{t.cifre.map(([n, x]: string[]) => <div key={x}><div style={{ fontSize: 30, fontWeight: 800, color: R }}>{n}</div><div style={{ fontSize: 13, lineHeight: '17px', color: '#bbb' }}>{x}</div></div>)}</div>

        <div className="og-vantaggi">
          {vantaggi.map(([n, titolo, vista]) => (
            <section key={n}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 16 }}><span style={{ fontSize: 15, fontWeight: 800, color: R }}>{n}</span><h2 style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>{titolo}</h2></div>
              {vista}
            </section>
          ))}
        </div>

        <div className="og-stand" style={{ backgroundImage: `url(${F}stand-fiera.webp)` }}><span>{t.stand}</span></div>

        <section id="angebote" style={{ padding: '44px 0 56px' }}>
          <h2 style={{ fontSize: 30, fontWeight: 800, margin: '0 0 22px' }}>{t.prenota}</h2>
          <div className="og-tre">
            {offerte.map(o => {
              const top = o.codice === 'social'
              return (
                <div key={o.codice} style={{ background: '#1c1c1c', border: top ? `2px solid ${R}` : '1px solid #333', borderRadius: 18, padding: 22, position: 'relative', display: 'flex', flexDirection: 'column' }}>
                  {top && <span style={{ position: 'absolute', top: -12, right: 16, background: R, color: '#fff', fontSize: 11, fontWeight: 700, letterSpacing: 1, padding: '4px 10px', borderRadius: 999 }}>{t.consigliata}</span>}
                  <div style={{ fontSize: 17, fontWeight: 700 }}>{t.offerte[o.codice].nome}</div>
                  <div style={{ fontSize: 34, fontWeight: 800, margin: '6px 0 2px' }}>{chf(o.prezzo)}</div>
                  <div style={{ fontSize: 13, color: '#aaa', marginBottom: 14 }}>{t.unaTantum}</div>
                  <div style={{ flex: 1 }}>{t.offerte[o.codice].voci.map((v: string) => <div key={v} style={{ display: 'flex', gap: 8, fontSize: 15, lineHeight: '21px', marginBottom: 8 }}><span style={{ color: R, fontWeight: 700 }}>✓</span><span>{v}</span></div>)}</div>
                  <button onClick={() => paga(o.codice)} disabled={!!occupato || l.stato === 'pagato'} style={{ marginTop: 14, minHeight: 52, border: 0, borderRadius: 12, background: R, color: '#fff', fontWeight: 700, fontSize: 16, fontFamily: 'inherit', cursor: 'pointer' }}>
                    {occupato === o.codice ? t.attendi : t.scegli}
                  </button>
                </div>
              )
            })}
          </div>
          {errore && <p role="status" style={{ marginTop: 16, color: '#ff8a92' }}>{errore}</p>}
        </section>
      </div>
    </div>
  )
}

const CSS = `
.og-largo{max-width:1120px;margin:0 auto;padding:0 20px;box-sizing:border-box}
.og-collage{display:grid;grid-template-columns:2fr 1fr;grid-template-rows:180px 180px;gap:8px;margin-top:26px}
.og-collage img{width:100%;height:100%;object-fit:cover;border-radius:16px;display:block}
.og-collage img:first-child{grid-row:span 2}
.og-cifre{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:18px}
.og-cifre>div{background:#1c1c1c;border-radius:14px;padding:14px 8px;text-align:center}
.og-vantaggi{display:grid;grid-template-columns:1fr 1fr;gap:44px 40px;margin-top:44px}
.og-stand{margin-top:44px;height:240px;border-radius:18px;background-size:cover;background-position:center;position:relative;overflow:hidden;display:flex;align-items:flex-end}
.og-stand:before{content:'';position:absolute;inset:0;background:linear-gradient(0deg,rgba(0,0,0,.85),rgba(0,0,0,0))}
.og-stand span{position:relative;padding:18px;font-size:19px;font-weight:700;line-height:25px}
.og-tre{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}
@media(max-width:860px){
.og-collage{grid-template-rows:120px 120px}
.og-vantaggi,.og-tre{grid-template-columns:1fr}
.og-stand{height:200px}
}
`
