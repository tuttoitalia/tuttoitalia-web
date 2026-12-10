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
// Senza token (pagina aperta dal sito, non dalla mail): offerte con questi prezzi, la scelta passa prima dalla scheda.
const PREZZI: { codice: Codice; prezzo: number }[] = [{ codice: 'evidenza', prezzo: 19000 }, { codice: 'social', prezzo: 39000 }, { codice: 'articolo', prezzo: 69000 }]
const GENERICO: Record<Lingua, string> = { it: 'Il vostro locale', de: 'Ihr Lokal', fr: 'Votre établissement', en: 'Your restaurant' }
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

// Anteprima della scheda «In evidenza» nella guida, usata anche nella pagina di iscrizione (10.12.2026).
export function SchedaEvidenza({ lang, nome, indirizzo, citta, foto }: { lang: Lingua; nome: string; indirizzo: string; citta: string; foto?: string }) {
  const t = T[lang]
  return (
    <div style={{ background: '#fff', border: `2px solid ${ORO}`, borderRadius: 16, padding: 14, color: '#1a1a1a', boxShadow: '0 10px 28px rgba(0,0,0,.14)' }}>
      <span style={{ display: 'inline-block', background: ORO, color: '#fff', fontSize: 11, fontWeight: 700, letterSpacing: 1, padding: '3px 10px', borderRadius: 999, marginBottom: 8 }}>{t.evid}</span>
      {foto
        ? <img src={foto} alt="" style={{ width: '100%', height: 150, objectFit: 'cover', borderRadius: 12, display: 'block' }} />
        : <div aria-hidden="true" className="font-cooper" style={{ height: 150, borderRadius: 12, background: '#efe6d6', color: '#8a6a1f', fontSize: 48, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{(nome.trim()[0] || '?').toUpperCase()}</div>}
      <div className="font-cooper" style={{ fontSize: 19, fontWeight: 700, marginTop: 10, lineHeight: 1.2 }}>{nome}</div>
      {indirizzo && <div style={{ fontSize: 13, color: '#555' }}>{indirizzo}</div>}
      {citta && <div style={{ fontSize: 13, color: '#8a6a1f', marginTop: 2 }}>{t.inCima(citta)}</div>}
    </div>
  )
}

export const cifreGuida = (lang: Lingua): string[][] => T[lang].cifre

const BOTTONE: React.CSSProperties = { marginTop: 14, minHeight: 52, border: 0, borderRadius: 12, background: R, color: '#fff', fontWeight: 700, fontSize: 16, fontFamily: 'inherit', cursor: 'pointer' }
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

  if (!caricata) return <div style={{ minHeight: '60vh' }} aria-busy="true" />
  if (token && (!l || !pagamenti)) return <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><h1 style={{ fontSize: 22 }}>{t.nonValido}</h1></div>

  const nome = l ? l.nome : GENERICO[lang]
  const citta = l?.citta || ''
  const foto = l?.foto?.[0]
  const indirizzo = l ? [l.indirizzo, [l.cap, l.citta].filter(Boolean).join(' ')].filter(Boolean).join(', ') : ''
  const lista = l ? offerte : PREZZI
  const v = V[lang]
  const check = (titolo: string, sotto: string) => (
    <div key={titolo} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
      <span aria-hidden="true" style={{ flex: 'none', width: 30, height: 30, borderRadius: '50%', background: 'var(--tv-rosa)', color: R, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>✓</span>
      <div><div style={{ fontSize: 16, fontWeight: 700 }}>{titolo}</div><div style={{ fontSize: 14, color: 'var(--tv-grigio)' }}>{sotto}</div></div>
    </div>
  )

  // Design B «Foto grande e tre pacchetti» scelto da Cirano il 10.12.2026: chiaro, foto vera in apertura, anteprime, pacchetti bianchi.
  return (
    <div className="tv-pag" style={{ background: 'var(--tv-fondo)', color: 'var(--tv-testo)' }}>
      <style>{CSS}</style>
      <section className="og-hero" style={{ backgroundImage: `url(${F}intro-folla.webp)` }}>
        <div className="og-largo og-hero-testo">
          <a href={token ? `${ISCRIZIONE[lang]}?t=${encodeURIComponent(token)}` : ISCRIZIONE[lang]} style={{ color: '#fff', fontSize: 14, textDecoration: 'none', opacity: 0.9 }}>← {t.torna}</a>
          <div style={{ marginTop: 18 }}><span style={{ display: 'inline-block', background: R, color: '#fff', fontSize: 12, fontWeight: 800, letterSpacing: 1.2, padding: '6px 13px', borderRadius: 999, textTransform: 'uppercase' }}>{t.sopra}</span></div>
          <h1 style={{ fontSize: 'clamp(30px,4.6vw,48px)', lineHeight: 1.12, fontWeight: 800, margin: '14px 0 0', maxWidth: 640, color: '#fff' }}>{t.titolo}</h1>
        </div>
      </section>

      <section style={{ background: CALDO, paddingBottom: 56 }}>
        <div className="og-largo">
          <div className="og-cifre">{t.cifre.map(([n, x]: string[]) => <div key={x}><div style={{ fontSize: 32, fontWeight: 800, color: R }}>{n}</div><div style={{ fontSize: 13, lineHeight: '17px', color: 'var(--tv-grigio)' }}>{x}</div></div>)}</div>
          <div className="og-due">
            <div className="og-anteprime">
              <PostInstagram lang={lang} nome={nome} citta={citta} foto={foto} />
              <div className="og-ant-scheda"><SchedaEvidenza lang={lang} nome={nome} indirizzo={indirizzo} citta={citta} foto={foto} /></div>
            </div>
            <div>
              <h2 style={{ fontSize: 30, lineHeight: 1.2, fontWeight: 800, margin: '0 0 22px' }}>{v.cosi(nome)}</h2>
              <div style={{ display: 'grid', gap: 14 }}>{v.vantaggi.map(([a, b]) => check(a, b))}</div>
            </div>
          </div>
        </div>
      </section>

      <section id="angebote" className="og-largo" style={{ paddingTop: 52, paddingBottom: 64, scrollMarginTop: 80 }}>
        <h2 style={{ fontSize: 30, fontWeight: 800, margin: '0 0 24px' }}>{t.prenota}</h2>
        <div className="og-tre">
          {lista.map(o => {
            const top = o.codice === 'social'
            return (
              <div key={o.codice} style={{ background: 'var(--tv-card)', border: top ? `2px solid ${R}` : '1px solid var(--tv-bordo)', borderRadius: 18, padding: 22, position: 'relative', display: 'flex', flexDirection: 'column', boxShadow: '0 10px 30px rgba(0,0,0,.06)' }}>
                {top && <span style={{ position: 'absolute', top: -12, right: 16, background: R, color: '#fff', fontSize: 11, fontWeight: 700, letterSpacing: 1, padding: '4px 10px', borderRadius: 999 }}>{t.consigliata}</span>}
                <div style={{ fontSize: 17, fontWeight: 700 }}>{t.offerte[o.codice].nome}</div>
                <div style={{ fontSize: 34, fontWeight: 800, margin: '6px 0 2px' }}>{chf(o.prezzo)}</div>
                <div style={{ fontSize: 13, color: 'var(--tv-grigio)', marginBottom: 14 }}>{t.unaTantum}</div>
                <div style={{ flex: 1 }}>{t.offerte[o.codice].voci.map((x: string) => <div key={x} style={{ display: 'flex', gap: 8, fontSize: 15, lineHeight: '21px', marginBottom: 8 }}><span style={{ color: R, fontWeight: 700 }}>✓</span><span>{x}</span></div>)}</div>
                {l
                  ? <button onClick={() => paga(o.codice)} disabled={!!occupato || l.stato === 'pagato'} style={BOTTONE}>{occupato === o.codice ? t.attendi : t.scegli}</button>
                  : <a href={`${ISCRIZIONE[lang]}?o=${o.codice}#tv-scheda`} style={{ ...BOTTONE, display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}>{t.scegli}</a>}
              </div>
            )
          })}
        </div>
        {errore && <p role="status" style={{ marginTop: 16, color: 'var(--tv-rossotesto)', fontWeight: 600 }}>{errore}</p>}
      </section>
    </div>
  )
}

// Testi del design B (10.12.2026).
const V: Record<Lingua, { cosi: (n: string) => string; vantaggi: [string, string][] }> = {
  it: { cosi: n => `Così vedranno ${n}`, vantaggi: [['In cima alla guida della vostra città', '12 mesi, con etichetta e foto grandi'], ['Post su Facebook e Instagram', 'Da tuttoItalia, per la nostra community'], ['Segnalazione nella newsletter', 'Direttamente nella casella dei nostri lettori'], ['Articolo in 4 lingue', 'Scritto dalla nostra redazione']] },
  de: { cosi: n => `So wird ${n} gesehen`, vantaggi: [['Zuoberst im Führer Ihrer Stadt', '12 Monate, mit Label und grossen Fotos'], ['Post auf Facebook und Instagram', 'Von tuttoItalia, für unsere Community'], ['Hinweis in unserem Newsletter', 'Direkt in die Mailbox unserer Leser'], ['Artikel in 4 Sprachen', 'Von unserer Redaktion geschrieben']] },
  fr: { cosi: n => `Voici comment on verra ${n}`, vantaggi: [['En tête du guide de votre ville', '12 mois, avec étiquette et grandes photos'], ['Publication sur Facebook et Instagram', 'Par tuttoItalia, pour notre communauté'], ['Mention dans notre newsletter', 'Directement dans la boîte de nos lecteurs'], ['Article en 4 langues', 'Rédigé par notre rédaction']] },
  en: { cosi: n => `How ${n} will be seen`, vantaggi: [['At the top of your city’s guide', '12 months, with label and large photos'], ['Post on Facebook and Instagram', 'By tuttoItalia, for our community'], ['Mention in our newsletter', 'Straight to our readers’ inbox'], ['Article in 4 languages', 'Written by our editorial team']] },
}

const CALDO = 'var(--tv-caldo)'
const CSS = `
.og-largo{max-width:1160px;margin:0 auto;padding-left:20px;padding-right:20px;box-sizing:border-box}
.og-hero{position:relative;height:400px;background-size:cover;background-position:center;display:flex;align-items:flex-end}
.og-hero:before{content:'';position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.75),rgba(0,0,0,.12))}
.og-hero-testo{position:relative;width:100%;padding-bottom:70px}
.og-cifre{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;position:relative;top:-40px}
.og-cifre>div{background:var(--tv-card);border-radius:16px;padding:16px 8px;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,.08)}
.og-due{display:grid;grid-template-columns:1fr 1fr;gap:56px;align-items:center}
.og-anteprime{position:relative;min-height:450px}
.og-anteprime>div:first-child{position:absolute;left:10px;top:0;margin:0}
.og-ant-scheda{position:absolute;left:240px;top:70px;width:270px}
.og-tre{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px}
@media(max-width:860px){
.og-hero{height:340px}
.og-hero-testo{padding-bottom:60px}
.og-due,.og-tre{grid-template-columns:1fr}
.og-anteprime{min-height:0}
.og-anteprime>div:first-child{position:static;margin:0 auto}
.og-ant-scheda{display:none}
}
`
