'use client'
// Pannello «La tua zona» della fascia «Dalla tua regione». In cima il bottone «Usa la mia posizione»
// (simulazione «La tua zona: usa la mia posizione», bottone B scelto da Cirano il 30.10.2026): chiede
// il permesso al browser e mostra cosa sta succedendo (in attesa, trovata, bloccata con i passi per
// sbloccarla). Sotto, «oppure scrivi il CAP»: le due schede «Il mio CAP» e «La mia regione» (27.10.2026)
// con i suggerimenti dei comuni svizzeri (public/comuni-ch.json) e le città grandi. In fondo da dove
// viene la zona attuale (connessione internet, scelta del lettore). Telefono: pannello che sale dal
// basso sopra la pagina oscurata; computer: tendina sotto la pillola.
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import type { Lang } from '@/lib/i18n'
import { type Zona, type ZonaFascia, ZONE, ZONA_LABEL, CANTONE_ZONA, zonaDaCap } from '@/lib/regioni'

export type Posizione = { z: ZonaFascia; lat: number; lon: number; label: string }
type Comune = [string, string, number, number, string] // nome, cantone, lon, lat, "cap cap ..."

type Testi = {
  cap: string; regione: string; campo: string; rapide: string; chiudi: string; nonTrovato: string; noGps: string; fuori: string; zona: string
  usa: string; usaSotto: string; permessoPc: string; permessoTel: string; serve: string; attesa: string; attesaPc: string; attesaTel: string
  posDispositivo: string; mostra: string; bloccata: string; passiPc: string[]; passiTel: string[]; riprova: string; oppure: string
  origineIp: (luogo: string) => string; origineScelta: (luogo: string) => string; origineRegione: string; origineNessuna: string; tornaIp: string
}
const T: Record<Lang, Testi> = {
  it: { cap: 'Il mio CAP', regione: 'La mia regione', campo: 'Scrivi il CAP o la località', rapide: 'Scelte rapide', chiudi: 'Chiudi', nonTrovato: 'Località non trovata in Svizzera o in Italia', noGps: 'Il dispositivo non ha trovato la posizione. Riprova o scrivi il CAP.', fuori: 'Sembri fuori dalla Svizzera: scrivi il CAP o la località.', zona: 'La tua zona',
    usa: 'Usa la mia posizione', usaSotto: 'Trova la tua zona in un tocco', permessoPc: 'Il browser ti chiede il permesso: clicca «Consenti».', permessoTel: 'Il telefono ti chiede il permesso: tocca «Consenti».', serve: 'Serve solo a mostrarti le notizie e gli eventi vicino a te.',
    attesa: 'In attesa del tuo permesso', attesaPc: 'Il browser ha aperto una finestrella in alto, vicino alla barra dell’indirizzo: clicca «Consenti».', attesaTel: 'Rispondi alla finestra del telefono e tocca «Consenti».',
    posDispositivo: 'posizione del dispositivo', mostra: 'Mostra le notizie vicino a me', bloccata: 'La posizione è bloccata nel browser',
    passiPc: ['Clicca l’icona a sinistra dell’indirizzo tuttoitalia.ch', 'Accanto a «Posizione» scegli «Consenti»', 'Clicca «Ho sbloccato, riprova»'],
    passiTel: ['Apri le impostazioni del browser e cerca «Posizione»', 'Consenti la posizione per tuttoitalia.ch', 'Torna qui e tocca «Ho sbloccato, riprova»'],
    riprova: 'Ho sbloccato, riprova', oppure: 'oppure scrivi il CAP',
    origineIp: l => `Per ora la zona è ${l}: è ricavata dalla tua connessione internet, quindi può essere lontana anche 30 km.`,
    origineScelta: l => `Zona scelta da te: ${l}. Puoi cambiarla quando vuoi.`, origineRegione: 'Regione scelta da te. Puoi cambiarla quando vuoi.',
    origineNessuna: 'Non sappiamo ancora dove sei: usa la tua posizione o scrivi il CAP.', tornaIp: 'Torna alla zona della connessione' },
  de: { cap: 'Meine PLZ', regione: 'Meine Region', campo: 'PLZ oder Ort eingeben', rapide: 'Schnellauswahl', chiudi: 'Schliessen', nonTrovato: 'Ort in der Schweiz oder in Italien nicht gefunden', noGps: 'Das Gerät hat den Standort nicht gefunden. Versuchen Sie es nochmals oder geben Sie die PLZ ein.', fuori: 'Sie scheinen ausserhalb der Schweiz zu sein: Geben Sie PLZ oder Ort ein.', zona: 'Deine Region',
    usa: 'Meinen Standort verwenden', usaSotto: 'Ihre Region mit einem Klick', permessoPc: 'Der Browser fragt nach Ihrer Erlaubnis: Klicken Sie auf «Zulassen».', permessoTel: 'Das Telefon fragt nach Ihrer Erlaubnis: Tippen Sie auf «Zulassen».', serve: 'Damit zeigen wir Ihnen nur Nachrichten und Events in Ihrer Nähe.',
    attesa: 'Wir warten auf Ihre Erlaubnis', attesaPc: 'Der Browser hat oben, bei der Adressleiste, ein kleines Fenster geöffnet: Klicken Sie auf «Zulassen».', attesaTel: 'Antworten Sie im Fenster des Telefons und tippen Sie auf «Zulassen».',
    posDispositivo: 'Standort des Geräts', mostra: 'Nachrichten in meiner Nähe zeigen', bloccata: 'Der Standort ist im Browser gesperrt',
    passiPc: ['Klicken Sie auf das Symbol links neben der Adresse tuttoitalia.ch', 'Wählen Sie bei «Standort» die Option «Zulassen»', 'Klicken Sie auf «Freigegeben, nochmals versuchen»'],
    passiTel: ['Öffnen Sie die Browser-Einstellungen und suchen Sie «Standort»', 'Erlauben Sie den Standort für tuttoitalia.ch', 'Kommen Sie zurück und tippen Sie auf «Freigegeben, nochmals versuchen»'],
    riprova: 'Freigegeben, nochmals versuchen', oppure: 'oder PLZ eingeben',
    origineIp: l => `Ihre Region ist im Moment ${l}: Sie stammt aus Ihrer Internetverbindung und kann bis zu 30 km daneben liegen.`,
    origineScelta: l => `Von Ihnen gewählt: ${l}. Sie können sie jederzeit ändern.`, origineRegione: 'Von Ihnen gewählte Region. Sie können sie jederzeit ändern.',
    origineNessuna: 'Wir wissen noch nicht, wo Sie sind: Verwenden Sie Ihren Standort oder geben Sie die PLZ ein.', tornaIp: 'Zurück zur Region der Verbindung' },
  fr: { cap: 'Mon NPA', regione: 'Ma région', campo: 'Indique ton NPA ou ta localité', rapide: 'Choix rapide', chiudi: 'Fermer', nonTrovato: 'Localité introuvable en Suisse ou en Italie', noGps: 'L’appareil n’a pas trouvé la position. Réessaie ou indique ton NPA.', fuori: 'Tu sembles hors de Suisse : indique ton NPA ou ta localité.', zona: 'Ta région',
    usa: 'Utiliser ma position', usaSotto: 'Ta région en un geste', permessoPc: 'Le navigateur te demande l’autorisation : clique sur « Autoriser ».', permessoTel: 'Le téléphone te demande l’autorisation : touche « Autoriser ».', serve: 'Elle sert seulement à te montrer les nouvelles et les événements près de chez toi.',
    attesa: 'En attente de ton autorisation', attesaPc: 'Le navigateur a ouvert une petite fenêtre en haut, près de la barre d’adresse : clique sur « Autoriser ».', attesaTel: 'Réponds à la fenêtre du téléphone et touche « Autoriser ».',
    posDispositivo: 'position de l’appareil', mostra: 'Voir les nouvelles près de chez moi', bloccata: 'La position est bloquée dans le navigateur',
    passiPc: ['Clique sur l’icône à gauche de l’adresse tuttoitalia.ch', 'À côté de « Position », choisis « Autoriser »', 'Clique sur « Débloqué, réessayer »'],
    passiTel: ['Ouvre les réglages du navigateur et cherche « Position »', 'Autorise la position pour tuttoitalia.ch', 'Reviens ici et touche « Débloqué, réessayer »'],
    riprova: 'Débloqué, réessayer', oppure: 'ou indique ton NPA',
    origineIp: l => `Pour l’instant ta région est ${l} : elle vient de ta connexion internet, elle peut donc être à 30 km.`,
    origineScelta: l => `Choisie par toi : ${l}. Tu peux la changer quand tu veux.`, origineRegione: 'Région choisie par toi. Tu peux la changer quand tu veux.',
    origineNessuna: 'Nous ne savons pas encore où tu es : utilise ta position ou indique ton NPA.', tornaIp: 'Revenir à la région de la connexion' },
  en: { cap: 'My postcode', regione: 'My region', campo: 'Enter your postcode or town', rapide: 'Quick picks', chiudi: 'Close', nonTrovato: 'Place not found in Switzerland or Italy', noGps: 'Your device could not find its location. Try again or enter your postcode.', fuori: 'You seem to be outside Switzerland: enter your postcode or town.', zona: 'Your region',
    usa: 'Use my location', usaSotto: 'Find your area in one tap', permessoPc: 'Your browser asks for permission: click “Allow”.', permessoTel: 'Your phone asks for permission: tap “Allow”.', serve: 'We only use it to show you news and events near you.',
    attesa: 'Waiting for your permission', attesaPc: 'Your browser opened a small window at the top, near the address bar: click “Allow”.', attesaTel: 'Answer the window on your phone and tap “Allow”.',
    posDispositivo: 'device location', mostra: 'Show news near me', bloccata: 'Location is blocked in your browser',
    passiPc: ['Click the icon to the left of the tuttoitalia.ch address', 'Next to “Location” choose “Allow”', 'Click “Unblocked, try again”'],
    passiTel: ['Open your browser settings and look for “Location”', 'Allow location for tuttoitalia.ch', 'Come back and tap “Unblocked, try again”'],
    riprova: 'Unblocked, try again', oppure: 'or enter your postcode',
    origineIp: l => `For now your area is ${l}: it comes from your internet connection, so it can be up to 30 km off.`,
    origineScelta: l => `Chosen by you: ${l}. You can change it at any time.`, origineRegione: 'Region chosen by you. You can change it at any time.',
    origineNessuna: 'We do not know where you are yet: use your location or enter your postcode.', tornaIp: 'Back to the connection’s area' },
}
export type OrigineZona = { tipo: 'ip' | 'scelta' | 'regione' | 'nessuna'; luogo?: string }
const CITTA_ZONA: Record<Zona, Record<Lang, string>> = {
  tedesca: { it: 'Zurigo, Basilea, Berna, Lucerna', de: 'Zürich, Basel, Bern, Luzern', fr: 'Zurich, Bâle, Berne, Lucerne', en: 'Zurich, Basel, Bern, Lucerne' },
  francese: { it: 'Ginevra, Losanna, Friburgo', de: 'Genf, Lausanne, Freiburg', fr: 'Genève, Lausanne, Fribourg', en: 'Geneva, Lausanne, Fribourg' },
  italiana: { it: 'Lugano, Bellinzona, Locarno', de: 'Lugano, Bellinzona, Locarno', fr: 'Lugano, Bellinzone, Locarno', en: 'Lugano, Bellinzona, Locarno' },
}
// scelte rapide: CAP, nome per lingua, coordinate del centro
const RAPIDE: { cap: string; nome: Record<Lang, string>; lat: number; lon: number; z: Zona }[] = [
  { cap: '8001', nome: { it: 'Zurigo', de: 'Zürich', fr: 'Zurich', en: 'Zurich' }, lat: 47.3769, lon: 8.5417, z: 'tedesca' },
  { cap: '4051', nome: { it: 'Basilea', de: 'Basel', fr: 'Bâle', en: 'Basel' }, lat: 47.5596, lon: 7.5886, z: 'tedesca' },
  { cap: '3011', nome: { it: 'Berna', de: 'Bern', fr: 'Berne', en: 'Bern' }, lat: 46.948, lon: 7.4474, z: 'tedesca' },
  { cap: '6900', nome: { it: 'Lugano', de: 'Lugano', fr: 'Lugano', en: 'Lugano' }, lat: 46.0037, lon: 8.9511, z: 'italiana' },
  { cap: '1201', nome: { it: 'Ginevra', de: 'Genf', fr: 'Genève', en: 'Geneva' }, lat: 46.2044, lon: 6.1432, z: 'francese' },
]

let comuniCache: Promise<Comune[]> | null = null
const caricaComuni = () => (comuniCache ??= fetch('/comuni-ch.json').then(r => (r.ok ? r.json() : [])).catch(() => []))
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
const zonaComune = (cantone: string, cap: string): Zona | null => (cantone === 'GR' && cap) || !CANTONE_ZONA[cantone] ? zonaDaCap(cap) : CANTONE_ZONA[cantone]

function cerca(comuni: Comune[], q: string): Posizione[] {
  const t = norm(q)
  if (t.length < 2) return []
  const cap = t.match(/^\d{2,4}/)?.[0]
  const nome = t.replace(/^\d{2,4}\s*/, '')
  const out: { p: Posizione; r: number }[] = []
  for (const [n, cant, lon, lat, caps] of comuni) {
    const nn = norm(n)
    let r = -1
    let c = caps.split(' ')[0] || ''
    if (cap) {
      const trovato = caps.split(' ').find(x => x.startsWith(cap))
      if (!trovato || (nome && !nn.startsWith(nome))) continue
      c = trovato; r = trovato === cap ? 0 : 1
    } else if (nn.startsWith(t)) r = nn === t ? 0 : 1
    else if (nn.includes(t)) r = 2
    if (r < 0) continue
    const z = zonaComune(cant, c)
    if (!z) continue
    out.push({ p: { z, lat, lon, label: `${c} ${n}` }, r })
  }
  return out.sort((a, b) => a.r - b.r || a.p.label.length - b.p.label.length).slice(0, 5).map(x => x.p)
}

export default function PannelloZona({ lang, zona, origine, onZona, onPosizione, onCerca, onAutomatica, onChiudi }: {
  lang: Lang; zona: ZonaFascia; origine: OrigineZona
  onZona: (z: Zona) => void
  onPosizione: (p: Posizione) => void
  onCerca: (testo: string) => Promise<Posizione | null>
  onAutomatica: () => void
  onChiudi: () => void
}) {
  const t = T[lang] || T.it
  const [scheda, setScheda] = useState<'cap' | 'regione'>('cap')
  const [testo, setTesto] = useState('')
  const [comuni, setComuni] = useState<Comune[]>([])
  const [attivo, setAttivo] = useState(0)
  const [errore, setErrore] = useState('')
  const [occupato, setOccupato] = useState(false)
  // Posizione del dispositivo: pronto, in attesa del permesso, trovata (da confermare), bloccata
  const [gps, setGps] = useState<'pronto' | 'attesa' | 'trovata' | 'bloccata'>('pronto')
  const [trovata, setTrovata] = useState<Posizione | null>(null)
  const [erroreGps, setErroreGps] = useState('')
  const [telefono, setTelefono] = useState(false)
  useEffect(() => { setTelefono(window.matchMedia('(pointer: coarse)').matches) }, [])
  const campo = useRef<HTMLInputElement>(null)

  useEffect(() => { caricaComuni().then(setComuni) }, [])
  // sul computer il cursore va subito nel campo; sul telefono no, la tastiera coprirebbe il pannello
  useEffect(() => { if (scheda === 'cap' && window.matchMedia('(min-width: 640px)').matches) campo.current?.focus() }, [scheda])
  const proposte = useMemo(() => cerca(comuni, testo), [comuni, testo])

  async function invia(e: FormEvent) {
    e.preventDefault()
    if (proposte[attivo]) { onPosizione(proposte[attivo]); return }
    if (!testo.trim() || occupato) return
    setOccupato(true); setErrore('')
    try { const p = await onCerca(testo); if (p) onPosizione(p); else setErrore(t.nonTrovato) }
    catch { setErrore(t.nonTrovato) } finally { setOccupato(false) }
  }

  // «Usa la mia posizione»: se il permesso e' gia' negato si mostrano subito i passi per sbloccarlo,
  // altrimenti il browser apre la sua finestra e il pannello dice di rispondere li'.
  async function usaPosizione() {
    setErroreGps('')
    if (!('geolocation' in navigator)) { setErroreGps(t.noGps); return }
    try {
      const st = await navigator.permissions?.query({ name: 'geolocation' as PermissionName })
      if (st?.state === 'denied') { setGps('bloccata'); return }
    } catch { /* Safari vecchi: si chiede direttamente */ }
    setGps('attesa')
    navigator.geolocation.getCurrentPosition(async g => {
      const lista = comuni.length ? comuni : await caricaComuni()
      const { latitude: la, longitude: lo } = g.coords
      let meglio: Comune | null = null; let d = Infinity
      for (const c of lista) { const x = (c[3] - la) ** 2 + ((c[2] - lo) * 0.68) ** 2; if (x < d) { d = x; meglio = c } }
      // oltre ~30 km dal comune svizzero piu' vicino: fuori dalla Svizzera, decide la ricerca libera
      if (meglio && Math.sqrt(d) * 111 < 30) {
        const cap = meglio[4].split(' ')[0] || ''
        const z = zonaComune(meglio[1], cap)
        if (z) { setTrovata({ z, lat: la, lon: lo, label: `${cap} ${meglio[0]}` }); setGps('trovata'); return }
      }
      setGps('pronto'); setErroreGps(t.fuori)
    }, err => {
      if (err.code === err.PERMISSION_DENIED) setGps('bloccata')
      else { setGps('pronto'); setErroreGps(t.noGps) }
    }, { timeout: 20000, maximumAge: 600000 })
  }

  const sceltaRegione = zona !== 'italia'
  const seg = (on: boolean) => `h-11 rounded-[10px] font-cooper font-bold text-[14.5px] transition ${on ? 'bg-card text-ink shadow-[0_2px_8px_rgba(0,0,0,.12)]' : 'text-corpo hover:text-ink'}`

  return (
    <>
      {/* telefono: pagina oscurata dietro il pannello */}
      <div className="fixed inset-0 z-[89] bg-black/45 sm:hidden" onClick={onChiudi} aria-hidden />
      <div role="dialog" aria-label={t.zona}
        className="fixed inset-x-0 bottom-0 z-[90] max-h-[88vh] overflow-y-auto rounded-t-[24px] bg-card px-[18px] pt-2.5 pb-[calc(22px+env(safe-area-inset-bottom))] shadow-[0_-10px_40px_rgba(0,0,0,.25)]
          sm:absolute sm:inset-x-auto sm:bottom-auto sm:right-0 sm:top-[calc(100%+10px)] sm:z-30 sm:w-[400px] sm:max-h-none sm:overflow-visible sm:rounded-2xl sm:border sm:border-line sm:p-[18px] sm:shadow-[0_24px_60px_-20px_rgba(0,0,0,.35)]">
        <div className="mx-auto mb-3 h-[5px] w-11 rounded-full bg-line sm:hidden" aria-hidden />
        <div className="mb-3 flex items-center justify-between sm:hidden">
          <span className="font-cooper font-bold text-[18px] text-ink">{t.zona}</span>
          <button type="button" onClick={onChiudi} aria-label={t.chiudi} className="grid h-10 w-10 place-items-center rounded-full bg-line/60 text-ink">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>

        {/* 1. Posizione del dispositivo (bottone B della simulazione, 30.10.2026) */}
        {gps === 'pronto' && (
          <div>
            <button type="button" onClick={usaPosizione}
              className="group flex w-full items-center gap-3.5 rounded-2xl border-2 border-[#0a7343] bg-[#eef6f1] p-3.5 text-left transition hover:shadow-[0_6px_18px_-6px_rgba(10,115,67,.45)] dark:bg-[#0a7343]/15">
              <span aria-hidden className="grid h-12 w-12 flex-none place-items-center rounded-full bg-[#0a7343] text-white">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3"><circle cx="12" cy="12" r="3.2" /><circle cx="12" cy="12" r="7.5" /><path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3" /></svg>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-cooper font-bold text-[19px] leading-tight text-ink">{t.usa}</span>
                <span className="mt-0.5 block font-sans text-[14px] leading-snug text-corpo">{t.usaSotto}</span>
              </span>
              <span aria-hidden className="grid h-9 w-9 flex-none place-items-center rounded-full bg-[#0a7343] text-white transition-transform group-hover:translate-x-0.5">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </span>
            </button>
            {erroreGps
              ? <p role="alert" className="mt-2 px-0.5 font-sans text-[13.5px] leading-snug text-primary">{erroreGps}</p>
              : <p className="mt-2 px-0.5 font-sans text-[13px] leading-snug text-corpo">{telefono ? t.permessoTel : t.permessoPc} {t.serve}</p>}
          </div>
        )}
        {gps === 'attesa' && (
          <div role="status" className="rounded-2xl border-[1.5px] border-[#b9dcc8] bg-[#eef6f1] p-4 dark:bg-[#0a7343]/15">
            <p className="flex items-center gap-2.5 font-cooper font-bold text-[16px] text-[#0a5c36] dark:text-[#7fd1a6]">
              <span aria-hidden className="h-[18px] w-[18px] flex-none animate-spin rounded-full border-[2.5px] border-[#b9dcc8] border-t-[#0a7343]" />
              {t.attesa}
            </p>
            <p className="mt-2 font-sans text-[14px] leading-snug text-ink">{telefono ? t.attesaTel : t.attesaPc}</p>
          </div>
        )}
        {gps === 'trovata' && trovata && (
          <div role="status" className="rounded-2xl border-[1.5px] border-[#0a7343] bg-[#eef6f1] p-4 dark:bg-[#0a7343]/15">
            <div className="flex items-center gap-2.5">
              <span aria-hidden className="grid h-[34px] w-[34px] flex-none place-items-center rounded-full bg-[#0a7343] text-white">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="m5 12 5 5 9-10" /></svg>
              </span>
              <span>
                <span className="block font-cooper font-bold text-[17px] text-ink">{trovata.label}</span>
                <span className="block font-sans text-[13.5px] text-corpo">{trovata.z === 'italia' ? '' : `${ZONA_LABEL[trovata.z as Zona][lang]} · `}{t.posDispositivo}</span>
              </span>
            </div>
            <button type="button" onClick={() => onPosizione(trovata)} className="mt-3.5 h-12 w-full rounded-xl bg-ink font-cooper font-bold text-[15.5px] text-page">{t.mostra}</button>
          </div>
        )}
        {gps === 'bloccata' && (
          <div role="alert" className="rounded-2xl border-[1.5px] border-[#e8b04b] bg-[#fff7e8] p-4 dark:bg-[#e8b04b]/10">
            <p className="flex items-center gap-2.5 font-cooper font-bold text-[16px] text-[#7a4a00] dark:text-[#f0c36d]">
              <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" className="flex-none"><circle cx="12" cy="12" r="9" /><path d="M5.6 5.6l12.8 12.8" /></svg>
              {t.bloccata}
            </p>
            <ol className="mt-2.5 grid list-decimal gap-1 pl-5 font-sans text-[14px] leading-snug text-ink">
              {(telefono ? t.passiTel : t.passiPc).map(x => <li key={x}>{x}</li>)}
            </ol>
            <button type="button" onClick={usaPosizione} className="mt-3 h-11 rounded-xl border-[1.5px] border-ink bg-card px-4 font-cooper font-bold text-[14.5px] text-ink">{t.riprova}</button>
          </div>
        )}

        {/* 2. In alternativa: CAP o regione */}
        <div className="my-4 flex items-center gap-3 font-cooper font-bold text-[11px] uppercase tracking-[.14em] text-corpo" aria-hidden>
          <span className="h-px flex-1 bg-line" />{t.oppure}<span className="h-px flex-1 bg-line" />
        </div>

        {sceltaRegione && (
          <div className="grid grid-cols-2 gap-1 rounded-[14px] bg-line/60 p-1" role="tablist">
            <button type="button" role="tab" aria-selected={scheda === 'cap'} onClick={() => setScheda('cap')} className={seg(scheda === 'cap')}>{t.cap}</button>
            <button type="button" role="tab" aria-selected={scheda === 'regione'} onClick={() => setScheda('regione')} className={seg(scheda === 'regione')}>{t.regione}</button>
          </div>
        )}

        {(scheda === 'cap' || !sceltaRegione) ? (
          <div className="mt-3.5">
            <form onSubmit={invia} className="relative">
              <label className="flex h-14 items-center gap-2.5 rounded-2xl border-2 border-[#0a7343] bg-card pl-3.5 pr-1.5 focus-within:shadow-[0_0_0_4px_rgba(10,115,67,.14)]">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#c1121f" strokeWidth="2.2" aria-hidden className="flex-none"><path d="M12 21s-6-5.3-6-10a6 6 0 0 1 12 0c0 4.7-6 10-6 10z" /><circle cx="12" cy="11" r="2.2" /></svg>
                <span className="sr-only">{t.campo}</span>
                <input ref={campo} value={testo} onChange={e => { setTesto(e.target.value); setAttivo(0); setErrore('') }}
                  onKeyDown={e => {
                    if (e.key === 'ArrowDown') { e.preventDefault(); setAttivo(a => Math.min(a + 1, proposte.length - 1)) }
                    else if (e.key === 'ArrowUp') { e.preventDefault(); setAttivo(a => Math.max(a - 1, 0)) }
                  }}
                  inputMode="search" autoComplete="off" placeholder={t.campo} aria-autocomplete="list" aria-expanded={proposte.length > 0}
                  className="min-w-0 flex-1 bg-transparent font-sans text-[17px] font-semibold text-ink outline-none placeholder:font-normal placeholder:text-corpo" />
                <button type="submit" disabled={occupato || !testo.trim()} className="h-11 rounded-xl bg-[#0a7343] px-[18px] font-cooper font-bold text-[15px] text-white disabled:opacity-50">OK</button>
              </label>
              {proposte.length > 0 && (
                <ul role="listbox" className="mt-1.5 overflow-hidden rounded-[14px] border border-line bg-card">
                  {proposte.map((p, i) => (
                    <li key={p.label} role="option" aria-selected={i === attivo}>
                      <button type="button" onClick={() => onPosizione(p)}
                        className={`flex min-h-12 w-full items-center gap-2.5 border-b border-line/60 px-3.5 text-left font-sans text-[15.5px] text-ink last:border-0 ${i === attivo ? 'bg-line/50' : 'hover:bg-line/40'}`}>
                        <b className="min-w-[46px] text-[#0a7343]">{p.label.split(' ')[0]}</b>{p.label.split(' ').slice(1).join(' ')}
                        <span className="ml-auto text-[12px] text-corpo">{p.z === 'italia' ? '' : ZONA_LABEL[p.z as Zona][lang]}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </form>
            {errore && <p className="mt-2 text-[13px] text-primary">{errore}</p>}
            <p className="mt-3.5 font-cooper font-bold text-[11px] uppercase tracking-[.14em] text-corpo">{t.rapide}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {RAPIDE.map(r => (
                <button key={r.cap} type="button" onClick={() => onPosizione({ z: r.z, lat: r.lat, lon: r.lon, label: `${r.cap} ${r.nome[lang]}` })}
                  className="h-10 rounded-full border-[1.5px] border-line bg-line/30 px-3.5 font-sans text-[14px] font-semibold text-ink hover:border-ink">
                  {r.nome[lang]}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-3.5 grid gap-2">
            {ZONE.map(z => {
              const on = z === zona
              return (
                <button key={z} type="button" aria-pressed={on} onClick={() => onZona(z)}
                  className={`flex min-h-[62px] w-full items-center justify-between gap-3 rounded-[14px] border-[1.5px] px-4 py-2 text-left transition ${on ? 'border-ink bg-ink text-[rgb(var(--bg))]' : 'border-line bg-line/25 text-ink hover:border-ink'}`}>
                  <span>
                    <span className="block font-cooper font-bold text-[15.5px]">{ZONA_LABEL[z][lang]}</span>
                    <span className="block font-sans text-[12.5px] opacity-80">{CITTA_ZONA[z][lang]}</span>
                  </span>
                  <span aria-hidden className={`h-[22px] w-[22px] flex-none rounded-full ${on ? 'border-[6px] border-ink bg-[#22c55e] shadow-[0_0_0_2px_#22c55e]' : 'border-2 border-line'}`} />
                </button>
              )
            })}
          </div>
        )}

        {/* 3. Da dove viene la zona attuale */}
        <div className="mt-4 flex items-start gap-2.5 border-t border-line pt-3.5">
          <svg aria-hidden width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mt-px flex-none text-corpo"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></svg>
          <div className="min-w-0 font-sans text-[13px] leading-snug text-corpo">
            <p>{origine.tipo === 'ip' && origine.luogo ? t.origineIp(origine.luogo)
              : origine.tipo === 'scelta' && origine.luogo ? t.origineScelta(origine.luogo)
              : origine.tipo === 'regione' ? t.origineRegione : t.origineNessuna}</p>
            {(origine.tipo === 'scelta' || origine.tipo === 'regione') && (
              <button type="button" onClick={onAutomatica} className="mt-1 min-h-9 underline underline-offset-2 hover:text-primary">{t.tornaIp}</button>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
