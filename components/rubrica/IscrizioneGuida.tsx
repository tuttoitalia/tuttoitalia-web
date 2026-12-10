'use client'
// Iscrizione dei ristoranti alla guida «tuttoItalia in tavola» DENTRO il sito (Cirano, 10.12.2026: chi arriva
// dalla mail deve restare su tuttoitalia.ch, con banner, menu e piè di pagina del layout).
// Dati e pagamenti: my.tuttoitalia.ch/api/pubblico/guida (token opaco nella query ?t=).
// Bianco, nero e rosso tuttoItalia (scelta di Cirano, 10.12.2026). Testi in 4 lingue.
import GuidaVicini from './GuidaVicini'
import { PostInstagram, cifreGuida } from './OfferteGuida'
const F = '/img/guida-offerte/'
const OFFERTE: Record<'it' | 'de' | 'fr' | 'en', string> = { it: '/guida-ristoranti/offerte', de: '/de/restaurantfuehrer/angebote', fr: '/fr/guide-restaurants/offres', en: '/en/restaurant-guide/offers' }
import { useEffect, useRef, useState } from 'react'

export type Lingua = 'it' | 'de' | 'fr' | 'en'
type Codice = 'evidenza' | 'social' | 'articolo'
type Locale = {
  nome: string; categoria: string | null; indirizzo: string | null; cap: string | null; citta: string | null
  telefono: string | null; sito: string | null; lingua: string; stato: string; descrizione: string | null
  orari: string | null; menu_url: string | null; foto: string[]; referente: string | null; offerta: string | null; evidenza_fino: string | null
  lat?: number | null; lon?: number | null
}

const GUIDA: Record<Lingua, string> = {
  it: 'https://www.tuttoitalia.ch/rubrica/gastronomia/guida',
  de: 'https://www.tuttoitalia.ch/rubrica/gastronomie-german/guida',
  fr: 'https://www.tuttoitalia.ch/rubrica/gastronomie-french/guida',
  en: 'https://www.tuttoitalia.ch/rubrica/gastronomy/guida',
}

const T: Record<Lingua, Record<string, any>> = {
  it: {
    nuovoTitolo: 'Inserisci il tuo ristorante', nuovoSotto: 'Ristoranti, pizzerie e gelaterie italiane in Svizzera', locale: 'Il vostro locale', nomeLocale: 'Nome del locale', tipo: 'Tipo di locale', tipi: ['Ristorante italiano', 'Pizzeria', 'Gelateria', 'Bar', 'Altro'], altroTipo: 'Che tipo di locale?', via: 'Indirizzo', cap: 'NPA', citta: 'Località', email: 'E-mail', sotto: 'La guida ai ristoranti, alle pizzerie e alle gelaterie in Svizzera', vedi: 'Vedi la guida', scheda: 'La scheda del vostro locale',
    gratis: 'Inserimento gratuito', referente: 'Persona di contatto', telefono: 'Telefono', sito: 'Sito web', menu: 'Link al menù',
    orari: 'Orari di apertura', descrizione: 'Descrizione del locale', foto: 'Foto del locale e dei piatti', aggiungi: 'Aggiungi foto', togli: 'Togli',
    conferma: 'Conferma l’inserimento gratuito', salva: 'Salva', mancano: 'Compilate tutti i campi obbligatori.', obbligatorio: 'Campo obbligatorio', dalSito: 'Compila dal sito', sitoTrovati: 'Dati inseriti: controllateli.', sitoNiente: 'Nessun dato trovato sul sito.', aggiorna: 'Aggiorna la scheda', salvata: 'Grazie! La scheda è salvata: la redazione la pubblica nei prossimi giorni.',
    visibilita: 'Più visibilità per il vostro locale', prenota: 'Prenota e paga', piuInfo: 'Maggiori informazioni', unaTantum: 'una tantum, 12 mesi', scelta: 'Consigliato', gratis100: '100% gratuito', gratisTitolo: 'L’inserimento nella guida è gratuito.', spunte: ['Nessun costo', 'Nessun abbonamento', 'Nessun impegno'], facoltativo: 'Facoltativo', canali: 'Post su Instagram e Facebook, newsletter e articolo in 4 lingue.', domanda: 'Volete più visibilità per il vostro locale?', ecco: 'Ecco le offerte che abbiamo creato per voi.',
    pagato: 'Grazie! Il pagamento è arrivato: la vostra offerta è attiva.', attiva: 'Offerta attiva fino al', no: 'Non desideriamo essere inseriti nella guida',
    noFatto: 'Va bene: non vi scriveremo più per la guida.', errore: 'Qualcosa non ha funzionato. Riprovate tra poco.', attendi: 'Un momento…', nonValido: 'Link non valido',
    offerte: {
      evidenza: { nome: 'In evidenza', voci: ['In cima alla guida della vostra città per 12 mesi', 'Etichetta «In evidenza» e foto grandi'] },
      social: { nome: 'Evidenza + social', voci: ['Tutto di «In evidenza»', 'Post su Facebook e Instagram di tuttoItalia', 'Segnalazione nella nostra newsletter'] },
      articolo: { nome: 'Articolo in 4 lingue', voci: ['Tutto di «Evidenza + social»', 'Articolo della redazione in italiano, tedesco, francese e inglese'] },
    },
  },
  de: {
    nuovoTitolo: 'Ihr Restaurant eintragen', nuovoSotto: 'Italienische Restaurants, Pizzerias und Gelaterias in der Schweiz', locale: 'Ihr Lokal', nomeLocale: 'Name des Lokals', tipo: 'Art des Lokals', tipi: ['Italienisches Restaurant', 'Pizzeria', 'Gelateria', 'Bar', 'Andere'], altroTipo: 'Welche Art von Lokal?', via: 'Adresse', cap: 'PLZ', citta: 'Ort', email: 'E-Mail', sotto: 'Der Führer zu italienischen Restaurants und Pizzerias in der Schweiz', vedi: 'Zum Restaurantführer', scheda: 'Das Profil Ihres Lokals',
    gratis: 'Kostenloser Eintrag', referente: 'Kontaktperson', telefono: 'Telefon', sito: 'Website', menu: 'Link zur Speisekarte',
    orari: 'Öffnungszeiten', descrizione: 'Beschreibung des Lokals', foto: 'Fotos des Lokals und der Gerichte', aggiungi: 'Fotos hinzufügen', togli: 'Entfernen',
    conferma: 'Kostenlosen Eintrag bestätigen', salva: 'Speichern', mancano: 'Bitte füllen Sie alle Pflichtfelder aus.', obbligatorio: 'Pflichtfeld', dalSito: 'Von der Website übernehmen', sitoTrovati: 'Daten übernommen: bitte prüfen.', sitoNiente: 'Auf der Website wurden keine Daten gefunden.', aggiorna: 'Profil aktualisieren', salvata: 'Danke! Das Profil ist gespeichert: Die Redaktion veröffentlicht es in den nächsten Tagen.',
    visibilita: 'Mehr Sichtbarkeit für Ihr Lokal', prenota: 'Buchen und bezahlen', piuInfo: 'Mehr Infos', unaTantum: 'einmalig, 12 Monate', scelta: 'Empfohlen', gratis100: '100% kostenlos', gratisTitolo: 'Der Eintrag im Führer ist kostenlos.', spunte: ['Keine Kosten', 'Kein Abonnement', 'Keine Verpflichtung'], facoltativo: 'Freiwillig', canali: 'Post auf Instagram und Facebook, Newsletter und Artikel in 4 Sprachen.', domanda: 'Möchten Sie mehr Sichtbarkeit für Ihr Lokal?', ecco: 'Diese Angebote haben wir für Sie zusammengestellt.',
    pagato: 'Danke! Die Zahlung ist eingegangen: Ihr Angebot ist aktiv.', attiva: 'Angebot aktiv bis', no: 'Wir möchten nicht in den Führer aufgenommen werden',
    noFatto: 'In Ordnung: Wir schreiben Ihnen wegen des Führers nicht mehr.', errore: 'Etwas hat nicht funktioniert. Bitte versuchen Sie es gleich noch einmal.', attendi: 'Einen Moment…', nonValido: 'Ungültiger Link',
    offerte: {
      evidenza: { nome: 'Hervorgehoben', voci: ['12 Monate zuoberst im Führer Ihrer Stadt', 'Label «Hervorgehoben» und grosse Fotos'] },
      social: { nome: 'Hervorgehoben + Social Media', voci: ['Alles von «Hervorgehoben»', 'Post auf Facebook und Instagram von tuttoItalia', 'Hinweis in unserem Newsletter'] },
      articolo: { nome: 'Artikel in 4 Sprachen', voci: ['Alles von «Hervorgehoben + Social Media»', 'Redaktioneller Artikel auf Italienisch, Deutsch, Französisch und Englisch'] },
    },
  },
  fr: {
    nuovoTitolo: 'Inscrire votre restaurant', nuovoSotto: 'Restaurants, pizzerias et gelaterias italiens en Suisse', locale: 'Votre établissement', nomeLocale: 'Nom de l’établissement', tipo: 'Type d’établissement', tipi: ['Restaurant italien', 'Pizzeria', 'Gelateria', 'Bar', 'Autre'], altroTipo: 'Quel type d’établissement ?', via: 'Adresse', cap: 'NPA', citta: 'Localité', email: 'E-mail', sotto: 'Le guide des restaurants et pizzerias italiens en Suisse', vedi: 'Voir le guide', scheda: 'La fiche de votre établissement',
    gratis: 'Inscription gratuite', referente: 'Personne de contact', telefono: 'Téléphone', sito: 'Site web', menu: 'Lien vers le menu',
    orari: 'Horaires d’ouverture', descrizione: 'Description de l’établissement', foto: 'Photos de l’établissement et des plats', aggiungi: 'Ajouter des photos', togli: 'Retirer',
    conferma: 'Confirmer l’inscription gratuite', salva: 'Enregistrer', mancano: 'Veuillez remplir tous les champs obligatoires.', obbligatorio: 'Champ obligatoire', dalSito: 'Remplir depuis le site', sitoTrovati: 'Données reprises : merci de les vérifier.', sitoNiente: 'Aucune donnée trouvée sur le site.', aggiorna: 'Mettre à jour la fiche', salvata: 'Merci ! La fiche est enregistrée : la rédaction la publie dans les prochains jours.',
    visibilita: 'Plus de visibilité pour votre établissement', prenota: 'Réserver et payer', piuInfo: 'Plus d’infos', unaTantum: 'paiement unique, 12 mois', scelta: 'Recommandé', gratis100: '100% gratuit', gratisTitolo: 'L’inscription dans le guide est gratuite.', spunte: ['Aucun frais', 'Aucun abonnement', 'Aucun engagement'], facoltativo: 'Facultatif', canali: 'Publication sur Instagram et Facebook, newsletter et article en 4 langues.', domanda: 'Souhaitez-vous plus de visibilité pour votre établissement ?', ecco: 'Voici les offres que nous avons créées pour vous.',
    pagato: 'Merci ! Le paiement est arrivé : votre offre est active.', attiva: 'Offre active jusqu’au', no: 'Nous ne souhaitons pas figurer dans le guide',
    noFatto: 'D’accord : nous ne vous écrirons plus au sujet du guide.', errore: 'Une erreur s’est produite. Veuillez réessayer dans un instant.', attendi: 'Un instant…', nonValido: 'Lien non valide',
    offerte: {
      evidenza: { nome: 'En vedette', voci: ['En tête du guide de votre ville pendant 12 mois', 'Étiquette « En vedette » et grandes photos'] },
      social: { nome: 'Vedette + réseaux sociaux', voci: ['Tout « En vedette »', 'Publication sur Facebook et Instagram de tuttoItalia', 'Mention dans notre newsletter'] },
      articolo: { nome: 'Article en 4 langues', voci: ['Tout « Vedette + réseaux sociaux »', 'Article de la rédaction en italien, allemand, français et anglais'] },
    },
  },
  en: {
    nuovoTitolo: 'Add your restaurant', nuovoSotto: 'Italian restaurants, pizzerias and gelaterias in Switzerland', locale: 'Your restaurant', nomeLocale: 'Restaurant name', tipo: 'Type', tipi: ['Italian restaurant', 'Pizzeria', 'Gelateria', 'Bar', 'Other'], altroTipo: 'What kind of place?', via: 'Address', cap: 'Postcode', citta: 'Town', email: 'Email', sotto: 'The guide to Italian restaurants and pizzerias in Switzerland', vedi: 'See the guide', scheda: 'Your restaurant’s profile',
    gratis: 'Free listing', referente: 'Contact person', telefono: 'Phone', sito: 'Website', menu: 'Link to the menu',
    orari: 'Opening hours', descrizione: 'Description of the restaurant', foto: 'Photos of the restaurant and dishes', aggiungi: 'Add photos', togli: 'Remove',
    conferma: 'Confirm the free listing', salva: 'Save', mancano: 'Please fill in all required fields.', obbligatorio: 'Required field', dalSito: 'Fill in from the website', sitoTrovati: 'Details added: please check them.', sitoNiente: 'No details found on the website.', aggiorna: 'Update the profile', salvata: 'Thank you! The profile is saved: our editors will publish it in the coming days.',
    visibilita: 'More visibility for your restaurant', prenota: 'Book and pay', piuInfo: 'More info', unaTantum: 'one-off, 12 months', scelta: 'Recommended', gratis100: '100% free', gratisTitolo: 'Being listed in the guide is free.', spunte: ['No cost', 'No subscription', 'No commitment'], facoltativo: 'Optional', canali: 'Post on Instagram and Facebook, newsletter and article in 4 languages.', domanda: 'Would you like more visibility for your restaurant?', ecco: 'Here are the offers we have created for you.',
    pagato: 'Thank you! The payment has arrived: your offer is active.', attiva: 'Offer active until', no: 'We do not wish to be listed in the guide',
    noFatto: 'Understood: we will not write to you about the guide again.', errore: 'Something went wrong. Please try again shortly.', attendi: 'One moment…', nonValido: 'Invalid link',
    offerte: {
      evidenza: { nome: 'Featured', voci: ['At the top of your city’s guide for 12 months', '«Featured» label and large photos'] },
      social: { nome: 'Featured + social', voci: ['Everything in «Featured»', 'Post on tuttoItalia’s Facebook and Instagram', 'Mention in our newsletter'] },
      articolo: { nome: 'Article in 4 languages', voci: ['Everything in «Featured + social»', 'Editorial article in Italian, German, French and English'] },
    },
  },
}

const chf = (c: number) => `CHF ${(c / 100).toLocaleString('de-CH')}.–`
const data = (iso: string) => new Date(iso).toLocaleDateString('de-CH', { day: '2-digit', month: '2-digit', year: 'numeric' })

const API = 'https://my.tuttoitalia.ch/api/pubblico/guida'
// Bar e «Altro» (scritto a mano) aggiunti il 10.12.2026 (Cirano). L'ultima voce dei tipi è sempre «Altro».
const CATEGORIE = ['Ristorante italiano', 'Pizzeria', 'Gelateria', 'Bar']
const OBBLIGATORI = ['referente', 'telefono', 'orari', 'descrizione'] as const

export default function IscrizioneGuida({ lang }: { lang: Lingua }) {
  const [token, setToken] = useState('')
  const [caricata, setCaricata] = useState(false)
  const [offerte, setOfferte] = useState<{ codice: Codice; prezzo: number }[]>([])
  const [pagamenti, setPagamenti] = useState(false)
  const [l, setL] = useState<Locale | null>(null)
  const [nuovo, setNuovo] = useState(false)
  const [n, setN] = useState({ nome: '', tipo: 0, altro: '', indirizzo: '', cap: '', citta: '', email: '' })
  const [f, setF] = useState({ referente: '', telefono: '', sito: '', menu_url: '', orari: '', descrizione: '' })
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null)
  // Campi obbligatori rimasti vuoti dopo Salva: bordo rosso e «Campo obbligatorio» sotto (soluzione A, Cirano 10.12.2026).
  const [errori, setErrori] = useState<string[]>([])
  const [esitoSito, setEsitoSito] = useState('')
  const [occupato, setOccupato] = useState<string | null>(null)
  const file = useRef<HTMLInputElement>(null)
  const t = T[lang]

  useEffect(() => {
    const q = new URLSearchParams(location.search)
    const tk = q.get('t') || '', sid = q.get('session_id')
    setToken(tk)
    if (!tk) { setNuovo(true); setCaricata(true); return }
    fetch(`${API}?t=${encodeURIComponent(tk)}${sid ? '&session_id=' + encodeURIComponent(sid) : ''}`).then(r => r.json()).then(d => {
      if (d.locale) {
        const x = d.locale as Locale
        setL(x); setOfferte(d.offerte || []); setPagamenti(!!d.pagamenti)
        setF({ referente: x.referente || '', telefono: x.telefono || '', sito: x.sito || '', menu_url: x.menu_url || '', orari: x.orari || '', descrizione: x.descrizione || '' })
        if (sid && (d.attivata || x.stato === 'pagato')) setMsg({ ok: true, t: T[lang].pagato })
      }
      if (sid) history.replaceState(null, '', `${location.pathname}?t=${encodeURIComponent(tk)}`)
    }).catch(() => {}).finally(() => setCaricata(true))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  if (!caricata) return <div style={S.vuoto} aria-busy="true" />
  if (!l && !nuovo) return <div style={S.vuoto}><h1 style={{ fontSize: 22 }}>{t.nonValido}</h1></div>

  async function invia(corpo: Record<string, unknown>) {
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: token, ...corpo }) })
    const d = await r.json().catch(() => ({}))
    if (!r.ok) throw new Error(d.error || t.errore)
    return d
  }
  async function conferma(e: React.FormEvent) {
    e.preventDefault()
    const vuoti: string[] = []
    if (nuovo) {
      for (const k of ['nome', 'indirizzo', 'cap', 'citta'] as const) if (!n[k].trim()) vuoti.push(k)
      if (!CATEGORIE[n.tipo] && !n.altro.trim()) vuoti.push('altro')
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(n.email.trim())) vuoti.push('email')
    }
    for (const k of OBBLIGATORI) if (!f[k].trim()) vuoti.push(k)
    setErrori(vuoti)
    if (vuoti.length) {
      setMsg({ ok: false, t: t.mancano })
      const primo = document.querySelector<HTMLElement>(`[data-campo="${vuoti[0]}"]`)
      primo?.scrollIntoView({ behavior: 'smooth', block: 'center' }); primo?.focus({ preventScroll: true })
      return
    }
    if (nuovo) {
      setOccupato('conferma'); setMsg(null)
      try {
        const d = await invia({ azione: 'nuovo', ...n, categoria: CATEGORIE[n.tipo] || n.altro.trim(), ...f, lang })
        const x = await fetch(`${API}?t=${encodeURIComponent(d.token)}`).then(r => r.json())
        history.replaceState(null, '', `${location.pathname}?t=${encodeURIComponent(d.token)}`)
        setToken(d.token); setL(x.locale); setOfferte(x.offerte || []); setPagamenti(!!x.pagamenti); setNuovo(false)
        setMsg({ ok: true, t: t.salvata })
      } catch { setMsg({ ok: false, t: t.errore }) } finally { setOccupato(null) }
      return
    }
    setOccupato('conferma'); setMsg(null)
    try { await invia({ azione: 'conferma', ...f }); setL({ ...l!, ...f, stato: l!.stato === 'pagato' ? 'pagato' : 'confermato' }); setMsg({ ok: true, t: t.salvata }) }
    catch { setMsg({ ok: false, t: t.errore }) } finally { setOccupato(null) }
  }
  // «Compila dal sito»: riempie solo i campi ancora vuoti con telefono, descrizione e menù letti dal sito.
  async function compilaDalSito() {
    setOccupato('sito'); setEsitoSito('')
    try {
      const d = await invia({ azione: 'dalsito', sito: f.sito })
      const x = d.dati || {}
      const nuovi = { ...f }
      let quanti = 0
      for (const k of ['telefono', 'descrizione', 'menu_url'] as const) if (x[k] && !f[k].trim()) { nuovi[k] = x[k]; quanti++ }
      setF(nuovi); setErrori(errori.filter(k => !(k in x)))
      setEsitoSito(quanti ? t.sitoTrovati : t.sitoNiente)
    } catch { setEsitoSito(t.sitoNiente) } finally { setOccupato(null) }
  }
  async function paga(codice: Codice) {
    setOccupato(codice); setMsg(null)
    try { const d = await invia({ azione: 'paga', offerta: codice, lang, ritorno: location.origin + location.pathname }); if (d.url) location.href = d.url; else throw new Error() }
    catch { setMsg({ ok: false, t: t.errore }); setOccupato(null) }
  }
  async function rifiuta() {
    setOccupato('rifiuta')
    try { await invia({ azione: 'rifiuta' }); setL({ ...l!, stato: 'rifiutato' }); setMsg({ ok: true, t: t.noFatto }) }
    catch { setMsg({ ok: false, t: t.errore }) } finally { setOccupato(null) }
  }
  async function caricaFoto(files: FileList | null) {
    if (!files?.length) return
    setOccupato('foto'); setMsg(null)
    try {
      for (const x of Array.from(files)) {
        const fd = new FormData(); fd.append('t', token); fd.append('foto', x)
        const r = await fetch(`${API}/foto`, { method: 'POST', body: fd })
        const d = await r.json().catch(() => ({}))
        if (!r.ok) throw new Error(d.error)
        setL(p => p ? { ...p, foto: d.foto } : p)
      }
    } catch (e: any) { setMsg({ ok: false, t: e?.message || t.errore }) } finally { setOccupato(null); if (file.current) file.current.value = '' }
  }
  async function togliFoto(url: string) {
    const r = await fetch(`${API}/foto`, { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t: token, url }) })
    const d = await r.json().catch(() => ({}))
    if (r.ok) setL(p => p ? { ...p, foto: d.foto } : p)
  }

  const indirizzo = l ? [l.indirizzo, [l.cap, l.citta].filter(Boolean).join(' ')].filter(Boolean).join(', ') : ''
  const togliErrore = (k: string) => { if (errori.includes(k)) setErrori(errori.filter(x => x !== k)) }
  const stile = (k: string) => errori.includes(k) ? { ...S.input, border: `2px solid ${ROSSO}`, background: '#FFF5F5' } : S.input
  const avviso = (k: string) => errori.includes(k) && (
    <span style={S.obbligatorio}><span style={S.punto} aria-hidden="true">!</span>{t.obbligatorio}</span>
  )
  const campoN = (k: 'nome' | 'altro' | 'indirizzo' | 'cap' | 'citta' | 'email', etichetta: string, tipo = 'text') => (
    <label style={S.label}><span>{etichetta}<span style={{ color: ROSSO }} aria-hidden="true"> *</span></span>
      <input type={tipo} value={n[k]} required data-campo={k} aria-invalid={errori.includes(k)} onChange={e => { setN({ ...n, [k]: e.target.value }); togliErrore(k) }} style={stile(k)} />
      {avviso(k)}
    </label>
  )
  const campo = (k: keyof typeof f, etichetta: string, tipo = 'text', area = false) => {
    const obbl = (OBBLIGATORI as readonly string[]).includes(k)
    const cambia = (v: string) => { setF({ ...f, [k]: v }); togliErrore(k) }
    return (
    <label style={S.label}><span>{etichetta}{obbl && <span style={{ color: ROSSO }} aria-hidden="true"> *</span>}</span>
      {area
        ? <textarea value={f[k]} required={obbl} data-campo={k} aria-invalid={errori.includes(k)} onChange={e => cambia(e.target.value)} rows={5} style={stile(k)} />
        : <input type={tipo} value={f[k]} required={obbl} data-campo={k} aria-invalid={errori.includes(k)} onChange={e => cambia(e.target.value)} style={stile(k)} />}
      {avviso(k)}
    </label>
    )
  }

  const spunta = (colore: string) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={colore} strokeWidth="3" aria-hidden="true" style={{ flex: 'none', marginTop: 3 }}><path d="M5 12l5 5 9-10" /></svg>
  )

  return (
    <div style={S.pagina}>
      <style>{CSS}</style>

      <div className="tv-largo tv-griglia">
        <div className="tv-titolo">
          <div style={S.sopra}><span style={S.pillola}>{t.gratis100}</span></div>
          <div style={S.sopra}><a href={GUIDA[lang]} style={S.torna}>tuttoItalia <span style={{ color: ROSSO }}>in tavola</span></a></div>
          <h1 style={S.nome}>{l ? l.nome : t.nuovoTitolo}</h1>
          <p style={S.indirizzo}>{l ? [l.categoria, indirizzo].filter(Boolean).join(' · ') : t.nuovoSotto}</p>
          {msg && msg.t === t.pagato && <p style={{ ...S.msg, ...S.ok }}>{msg.t}</p>}
          {l && l.stato === 'pagato' && l.evidenza_fino && !msg && <p style={{ ...S.msg, ...S.ok }}>{t.attiva} {data(l.evidenza_fino)}</p>}
          <div className="tv-collage"><img src={`${F}intro-folla.webp`} alt="" /><img src={`${F}volantini.webp`} alt="" /><img src={`${F}intro-team.webp`} alt="" /></div>
          <div className="tv-cifre">{cifreGuida(lang).map(([c, x]) => <div key={x}><div style={S.cifra}>{c}</div><div style={S.cifraTesto}>{x}</div></div>)}</div>
        </div>

        {l && <div className="tv-vicini-posto"><GuidaVicini lang={lang} nome={l.nome} indirizzo={indirizzo} lat={l.lat} lon={l.lon} citta={l.citta} /></div>}

        <aside className="tv-gratis" style={S.nero}>
          <div style={S.neroTitolo}>{t.gratisTitolo}</div>
          <div style={S.spunte}>{t.spunte.map((s: string) => <div key={s} style={S.spunta}>{spunta('#ff6b75')}{s}</div>)}</div>
        </aside>

        <form id="tv-scheda" onSubmit={conferma} noValidate className="tv-scheda" style={S.form}>
          {nuovo && <>
            <h2 style={S.h2}>{t.locale}</h2>
            <div className="tv-due">{campoN('nome', t.nomeLocale)}
              <label style={S.label}><span>{t.tipo}</span>
                <select value={n.tipo} onChange={e => setN({ ...n, tipo: Number(e.target.value) })} style={S.input}>{t.tipi.map((x: string, i: number) => <option key={x} value={i}>{x}</option>)}</select>
              </label>
              {!CATEGORIE[n.tipo] && campoN('altro', t.altroTipo)}
            </div>
            {campoN('indirizzo', t.via)}
            <div className="tv-due">{campoN('cap', t.cap)}{campoN('citta', t.citta)}</div>
            {campoN('email', t.email, 'email')}
          </>}
          <h2 style={S.h2}>{t.scheda}</h2>
          <div className="tv-due">{campo('referente', t.referente)}{campo('telefono', t.telefono, 'tel')}</div>
          <div className="tv-due">{campo('sito', t.sito, 'url')}{campo('menu_url', t.menu, 'url')}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <button type="button" onClick={compilaDalSito} disabled={!f.sito.trim() || !!occupato} style={{ ...S.bottoneSito, opacity: f.sito.trim() ? 1 : 0.5 }}>{occupato === 'sito' ? '…' : t.dalSito}</button>
            {esitoSito && <span style={{ fontSize: 14, color: '#555' }}>{esitoSito}</span>}
          </div>
          <div className="tv-due">{campo('orari', t.orari, 'text', true)}{campo('descrizione', t.descrizione, 'text', true)}</div>
          {l && <div style={S.label}>{t.foto}
            <div style={S.foto}>
              {l.foto.map(u => (
                <figure key={u} style={S.fig}>
                  <img src={u} alt="" style={S.img} />
                  <button type="button" onClick={() => togliFoto(u)} style={S.togli}>{t.togli}</button>
                </figure>
              ))}
              {l.foto.length < 8 && (
                <button type="button" onClick={() => file.current?.click()} disabled={occupato === 'foto'} style={S.piu}>
                  {occupato === 'foto' ? t.attendi : `+ ${t.aggiungi}`}
                </button>
              )}
            </div>
            <input ref={file} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={e => caricaFoto(e.target.files)} />
          </div>}
          <button type="submit" disabled={!!occupato} style={S.bottoneVerde}>
            {occupato === 'conferma' ? t.attendi : <><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>{t.salva}</>}
          </button>
          {msg && <p role="status" style={{ ...S.msg, ...(msg.ok ? S.ok : S.ko), margin: 0 }}>{msg.t}</p>}
        </form>
      </div>

      {/* Fascia «Mehr Sichtbarkeit» della versione 1 (Cirano, 10.12.2026): foto vere, anteprima Instagram e bottone verso «Mehr Infos». */}
      {(nuovo || (pagamenti && l)) && (
        <section id="angebote" style={S.fascia}>
          <div className="tv-largo tv-fascia">
            <div>
              <div style={S.facoltativo}>{t.facoltativo}</div>
              <h2 style={S.domanda}>{t.domanda}</h2>
              <p style={S.ecco}>{t.canali}</p>
              <div className="tv-foto2"><img src={`${F}volantini.webp`} alt="" /><img src={`${F}intro-team.webp`} alt="" /></div>
              {l
                ? <a href={`${OFFERTE[lang]}?t=${encodeURIComponent(token)}`} style={S.bottoneRosso}>{t.piuInfo}</a>
                : <a href="#tv-scheda" style={S.bottoneRosso}>{t.nuovoTitolo}</a>}
            </div>
            <PostInstagram lang={lang} nome={l ? l.nome : t.locale} citta={l?.citta || ''} foto={l?.foto?.[0]} />
          </div>
        </section>
      )}

      <footer className="tv-largo" style={S.piede}>
        {l && l.stato !== 'pagato' && l.stato !== 'rifiutato' ? <button onClick={rifiuta} disabled={!!occupato} style={S.no}>{t.no}</button> : <span />}
      </footer>
    </div>
  )
}

// Design scelto da Cirano il 10.12.2026: riquadro nero «100% gratuito» in alto, offerte su fascia nera con bottoni rossi.
const NERO = '#111111', ROSSO = '#CE2B37', LINEA = '#d6d6d6', GRIGIO = '#555555'
const CSS = `
.tv-largo{max-width:1120px;margin:0 auto;padding:0 20px;box-sizing:border-box}
.tv-griglia{display:grid;grid-template-columns:minmax(0,1fr) 400px;column-gap:56px;padding-top:44px;padding-bottom:56px;align-items:start}
.tv-titolo{grid-column:1;grid-row:1}
.tv-vicini-posto{grid-column:1;grid-row:2}
.tv-scheda{grid-column:1;grid-row:3}
.tv-gratis{grid-column:2;grid-row:1 / span 3;position:sticky;top:20px}
.tv-due{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.tv-tre{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}
.tv-solo-stretto{display:none}
.tv-collage{display:grid;grid-template-columns:2fr 1fr;grid-template-rows:150px 150px;gap:8px}
.tv-collage img{width:100%;height:100%;object-fit:cover;border-radius:16px;display:block}
.tv-collage img:first-child{grid-row:span 2}
.tv-cifre{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:12px 0 30px}
.tv-cifre>div{background:#1c1c1c;border-radius:14px;padding:14px 8px;text-align:center}
.tv-fascia{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:48px;align-items:center}
.tv-foto2{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:22px}
.tv-foto2 img{width:100%;height:190px;object-fit:cover;border-radius:14px;display:block}
@media(max-width:860px){
.tv-griglia{grid-template-columns:1fr;padding-top:26px;padding-bottom:36px}
.tv-titolo,.tv-vicini-posto,.tv-scheda,.tv-gratis{grid-column:1;grid-row:auto;position:static}
.tv-gratis{margin:4px 0 30px}
.tv-due,.tv-tre,.tv-fascia{grid-template-columns:1fr}
.tv-collage{grid-template-rows:110px 110px}
.tv-foto2 img{height:120px}
.tv-solo-largo{display:none}
.tv-solo-stretto{display:block}
}
input:focus-visible,textarea:focus-visible,button:focus-visible,a:focus-visible{outline:3px solid ${ROSSO};outline-offset:2px}
`
const S: Record<string, React.CSSProperties> = {
  pagina: { color: '#fff', background: '#0c0c0c', fontSize: 16, lineHeight: 1.5 },
  vuoto: { minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  sopra: { marginBottom: 10 },
  torna: { fontSize: 15, fontWeight: 800, color: '#fff', textDecoration: 'none' },
  cifra: { fontSize: 28, fontWeight: 800, color: ROSSO, lineHeight: 1.2 },
  cifraTesto: { fontSize: 13, lineHeight: '17px', color: '#bbb' },
  riga: { display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between', alignItems: 'center', paddingTop: 16, paddingBottom: 16 },
  marchio: { fontSize: 18, fontWeight: 800, color: '#1a1a1a', textDecoration: 'none', letterSpacing: -0.2 },
  lingue: { display: 'flex', gap: 4 },
  nome: { fontSize: 'clamp(30px, 4.5vw, 44px)', lineHeight: 1.12, margin: 0, fontWeight: 800, letterSpacing: -0.8 },
  indirizzo: { margin: '8px 0 22px', color: '#bbb', fontSize: 16 },
  msg: { borderRadius: 12, padding: '12px 16px', fontWeight: 600, margin: '0 0 20px' },
  ok: { background: '#e7f4ea', color: '#14532d', border: '1px solid #b7dfc1' },
  ko: { background: '#fdecea', color: '#8a1c12', border: '1px solid #f3c2bc' },
  nero: { background: '#1c1c1c', border: '1px solid #2c2c2c', color: '#fff', borderRadius: 20, padding: '28px 26px', boxSizing: 'border-box' },
  pillola: { display: 'inline-block', background: ROSSO, color: '#fff', borderRadius: 99, padding: '6px 14px', fontSize: 12, fontWeight: 700, letterSpacing: 1.2, textTransform: 'uppercase' },
  neroTitolo: { marginTop: 0, fontSize: 28, lineHeight: 1.2, fontWeight: 800 },
  spunte: { marginTop: 18, display: 'grid', gap: 10, fontSize: 17, fontWeight: 500 },
  spunta: { display: 'flex', gap: 10, alignItems: 'flex-start' },
  bottoneBianco: { marginTop: 26, width: '100%', minHeight: 54, borderRadius: 12, border: 0, background: '#fff', color: NERO, fontWeight: 700, fontSize: 16, fontFamily: 'inherit', cursor: 'pointer' },
  form: { display: 'grid', gap: 18, color: '#1a1a1a', background: '#fff', border: '1px solid #e8e8e8', borderRadius: 20, padding: 'clamp(20px, 3vw, 32px)', boxShadow: '0 12px 32px rgba(17,17,17,.07)' },
  h2: { fontSize: 22, fontWeight: 800, margin: '0 0 2px' },
  label: { display: 'grid', gap: 6, fontSize: 14, fontWeight: 600 },
  bottoneSito: { minHeight: 44, padding: '0 16px', borderRadius: 12, border: '1.5px solid #1a1a1a', background: '#fff', color: '#1a1a1a', fontWeight: 600, fontSize: 15, fontFamily: 'inherit', cursor: 'pointer' },
  obbligatorio: { display: 'flex', alignItems: 'center', gap: 6, color: '#B3141F', fontSize: 14, fontWeight: 600 },
  punto: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 18, height: 18, borderRadius: '50%', background: ROSSO, color: '#fff', fontSize: 12, fontWeight: 700, flex: 'none' },
  input: { font: 'inherit', fontSize: 16, padding: '12px 14px', borderRadius: 12, border: `1px solid ${LINEA}`, background: '#fff', color: '#1a1a1a', width: '100%', boxSizing: 'border-box' },
  foto: { display: 'flex', flexWrap: 'wrap', gap: 12 },
  fig: { margin: 0, width: 130, display: 'grid', gap: 4 },
  img: { width: 130, height: 98, objectFit: 'cover', borderRadius: 12, border: `1px solid ${LINEA}` },
  togli: { fontWeight: 600, fontSize: 13, fontFamily: 'inherit', color: ROSSO, background: 'none', border: 0, cursor: 'pointer', padding: 4 },
  piu: { width: 130, height: 98, borderRadius: 12, border: '1.5px dashed #9a9a9a', background: '#fafafa', color: '#1a1a1a', fontWeight: 600, fontSize: 14, fontFamily: 'inherit', cursor: 'pointer' },
  bottoneVerde: { marginTop: 8, width: '100%', minHeight: 56, borderRadius: 12, border: 0, background: '#0B5132', color: '#fff', fontWeight: 700, fontSize: 17, fontFamily: 'inherit', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 },
  bottoneNero: { marginTop: 6, width: '100%', minHeight: 54, borderRadius: 12, border: 0, background: '#1a1a1a', color: '#fff', fontWeight: 700, fontSize: 16, fontFamily: 'inherit', cursor: 'pointer' },
  fascia: { background: '#000', borderTop: '1px solid #222', color: '#fff', padding: '56px 0 64px', scrollMarginTop: 0 },
  facoltativo: { fontSize: 12, fontWeight: 700, letterSpacing: 1.2, textTransform: 'uppercase', color: '#ff6b75' },
  domanda: { margin: '10px 0 8px', fontSize: 'clamp(26px, 3.6vw, 36px)', lineHeight: 1.18, fontWeight: 800 },
  ecco: { margin: '0 0 30px', fontSize: 18, color: '#cfcfcf' },
  offerta: { background: '#fff', color: '#1a1a1a', borderRadius: 18, padding: '26px 24px', display: 'flex', flexDirection: 'column', border: '3px solid #fff' },
  consigliata: { border: `3px solid ${ROSSO}` },
  oTesta: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, minHeight: 28 },
  oNome: { fontSize: 19, fontWeight: 800 },
  badge: { background: '#FDE2E4', color: '#B00020', borderRadius: 99, padding: '4px 11px', fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap' },
  prezzoRiga: { marginTop: 10, display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', columnGap: 10 },
  prezzo: { fontSize: 36, fontWeight: 800, letterSpacing: -1, whiteSpace: 'nowrap' },
  piccolo: { fontSize: 14, color: GRIGIO },
  voci: { margin: '16px 0 22px', display: 'grid', gap: 10, fontSize: 16, lineHeight: 1.4, flexGrow: 1, alignContent: 'start' },
  bottoneRosso: { display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', boxSizing: 'border-box', width: '100%', minHeight: 52, borderRadius: 12, border: 0, background: ROSSO, color: '#fff', fontWeight: 700, fontSize: 16, fontFamily: 'inherit', cursor: 'pointer' },
  no: { background: 'none', border: 0, color: '#aaa', textDecoration: 'underline', fontSize: 14, fontFamily: 'inherit', cursor: 'pointer', minHeight: 44, padding: 0 },
  piede: { display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between', alignItems: 'center', fontSize: 14, color: '#aaa', paddingTop: 24, paddingBottom: 32 },
}
