'use client'
// Pannello «La tua zona» della fascia «Dalla tua regione», variante B «Morbida» (03.11.2026): scala
// piccola, card sfumata, città e regione come link. In cima «Usa la mia posizione»: chiede
// il permesso al browser e mostra cosa sta succedendo (in attesa, bloccata con i passi per
// sbloccarla). Sotto, «oppure scrivi il CAP» con i suggerimenti dei comuni svizzeri
// (public/comuni-ch.json) e le città grandi; «La mia regione» apre l'elenco delle tre regioni.
// In fondo da dove viene la zona attuale (connessione internet, scelta del lettore). Telefono: pannello che sale dal
// basso sopra la pagina oscurata; computer: tendina sotto la pillola.
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import type { Lang } from '@/lib/i18n'
import { type Zona, type ZonaFascia, ZONE, ZONA_LABEL, CANTONE_ZONA, zonaDaCap } from '@/lib/regioni'
import { nomiComune, nomeComuneIn, rangoComune } from '@/lib/nomi-comuni'

export type Posizione = { z: ZonaFascia; lat: number; lon: number; label: string }
type Comune = [string, string, number, number, string] // nome, cantone, lon, lat, "cap cap ..."

type Testi = {
  cap: string; regione: string; campo: string; rapide: string; chiudi: string; nonTrovato: string; noGps: string; fuori: string; zona: string
  usa: string; usaSotto: string; permessoPc: string; permessoTel: string; serve: string; attesa: string; attesaPc: string; attesaTel: string
  posDispositivo: string; mostra: string; bloccata: string; passiPc: string[]; passiTel: string[]; riprova: string; oppure: string; trova: string
  origineIp: (luogo: string) => string; origineScelta: (luogo: string) => string; origineRegione: string; origineNessuna: string; tornaIp: string
}
const T: Record<Lang, Testi> = {
  it: { cap: 'Il mio CAP', regione: 'La mia regione', campo: 'Scrivi il CAP o la località', rapide: 'Scelte rapide', chiudi: 'Chiudi', nonTrovato: 'Località non trovata in Svizzera o in Italia', noGps: 'Il dispositivo non ha trovato la posizione. Riprova o scrivi il CAP.', fuori: 'Sembri fuori dalla Svizzera: scrivi il CAP o la località.', zona: 'La tua zona',
    usa: 'Usa la mia posizione', usaSotto: 'Trova la tua zona in un tocco', permessoPc: 'Il browser ti chiede il permesso: clicca «Consenti».', permessoTel: 'Il telefono ti chiede il permesso: tocca «Consenti».', serve: 'Serve solo a mostrarti le notizie e gli eventi vicino a te.',
    attesa: 'In attesa del tuo permesso', attesaPc: 'Il browser ha aperto una finestrella in alto, vicino alla barra dell’indirizzo: clicca «Consenti».', attesaTel: 'Rispondi alla finestra del telefono e tocca «Consenti».',
    posDispositivo: 'posizione del dispositivo', mostra: 'Mostra le notizie vicino a me', bloccata: 'La posizione è bloccata nel browser',
    passiPc: ['Clicca l’icona a sinistra dell’indirizzo tuttoitalia.ch', 'Accanto a «Posizione» scegli «Consenti»', 'Clicca «Ho sbloccato, riprova»'],
    passiTel: ['Apri le impostazioni del browser e cerca «Posizione»', 'Consenti la posizione per tuttoitalia.ch', 'Torna qui e tocca «Ho sbloccato, riprova»'],
    riprova: 'Ho sbloccato, riprova', oppure: 'oppure scrivi il CAP', trova: 'Trova la mia zona',
    origineIp: l => `Per ora la zona è ${l}: è ricavata dalla tua connessione internet, quindi può essere lontana anche 30 km.`,
    origineScelta: l => `Zona scelta da te: ${l}. Puoi cambiarla quando vuoi.`, origineRegione: 'Regione scelta da te. Puoi cambiarla quando vuoi.',
    origineNessuna: 'Non sappiamo ancora dove sei: usa la tua posizione o scrivi il CAP.', tornaIp: 'Torna alla zona della connessione' },
  de: { cap: 'Meine PLZ', regione: 'Meine Region', campo: 'PLZ oder Ort eingeben', rapide: 'Schnellauswahl', chiudi: 'Schliessen', nonTrovato: 'Ort in der Schweiz oder in Italien nicht gefunden', noGps: 'Das Gerät hat den Standort nicht gefunden. Versuchen Sie es nochmals oder geben Sie die PLZ ein.', fuori: 'Sie scheinen ausserhalb der Schweiz zu sein: Geben Sie PLZ oder Ort ein.', zona: 'Deine Region',
    usa: 'Meinen Standort verwenden', usaSotto: 'Ihre Region mit einem Klick', permessoPc: 'Der Browser fragt nach Ihrer Erlaubnis: Klicken Sie auf «Zulassen».', permessoTel: 'Das Telefon fragt nach Ihrer Erlaubnis: Tippen Sie auf «Zulassen».', serve: 'Damit zeigen wir Ihnen nur Nachrichten und Events in Ihrer Nähe.',
    attesa: 'Wir warten auf Ihre Erlaubnis', attesaPc: 'Der Browser hat oben, bei der Adressleiste, ein kleines Fenster geöffnet: Klicken Sie auf «Zulassen».', attesaTel: 'Antworten Sie im Fenster des Telefons und tippen Sie auf «Zulassen».',
    posDispositivo: 'Standort des Geräts', mostra: 'Nachrichten in meiner Nähe zeigen', bloccata: 'Der Standort ist im Browser gesperrt',
    passiPc: ['Klicken Sie auf das Symbol links neben der Adresse tuttoitalia.ch', 'Wählen Sie bei «Standort» die Option «Zulassen»', 'Klicken Sie auf «Freigegeben, nochmals versuchen»'],
    passiTel: ['Öffnen Sie die Browser-Einstellungen und suchen Sie «Standort»', 'Erlauben Sie den Standort für tuttoitalia.ch', 'Kommen Sie zurück und tippen Sie auf «Freigegeben, nochmals versuchen»'],
    riprova: 'Freigegeben, nochmals versuchen', oppure: 'oder PLZ eingeben', trova: 'Meine Region finden',
    origineIp: l => `Ihre Region ist im Moment ${l}: Sie stammt aus Ihrer Internetverbindung und kann bis zu 30 km daneben liegen.`,
    origineScelta: l => `Von Ihnen gewählt: ${l}. Sie können sie jederzeit ändern.`, origineRegione: 'Von Ihnen gewählte Region. Sie können sie jederzeit ändern.',
    origineNessuna: 'Wir wissen noch nicht, wo Sie sind: Verwenden Sie Ihren Standort oder geben Sie die PLZ ein.', tornaIp: 'Zurück zur Region der Verbindung' },
  fr: { cap: 'Mon NPA', regione: 'Ma région', campo: 'Indique ton NPA ou ta localité', rapide: 'Choix rapide', chiudi: 'Fermer', nonTrovato: 'Localité introuvable en Suisse ou en Italie', noGps: 'L’appareil n’a pas trouvé la position. Réessaie ou indique ton NPA.', fuori: 'Tu sembles hors de Suisse : indique ton NPA ou ta localité.', zona: 'Ta région',
    usa: 'Utiliser ma position', usaSotto: 'Ta région en un geste', permessoPc: 'Le navigateur te demande l’autorisation : clique sur « Autoriser ».', permessoTel: 'Le téléphone te demande l’autorisation : touche « Autoriser ».', serve: 'Elle sert seulement à te montrer les nouvelles et les événements près de chez toi.',
    attesa: 'En attente de ton autorisation', attesaPc: 'Le navigateur a ouvert une petite fenêtre en haut, près de la barre d’adresse : clique sur « Autoriser ».', attesaTel: 'Réponds à la fenêtre du téléphone et touche « Autoriser ».',
    posDispositivo: 'position de l’appareil', mostra: 'Voir les nouvelles près de chez moi', bloccata: 'La position est bloquée dans le navigateur',
    passiPc: ['Clique sur l’icône à gauche de l’adresse tuttoitalia.ch', 'À côté de « Position », choisis « Autoriser »', 'Clique sur « Débloqué, réessayer »'],
    passiTel: ['Ouvre les réglages du navigateur et cherche « Position »', 'Autorise la position pour tuttoitalia.ch', 'Reviens ici et touche « Débloqué, réessayer »'],
    riprova: 'Débloqué, réessayer', oppure: 'ou indique ton NPA', trova: 'Trouver ma région',
    origineIp: l => `Pour l’instant ta région est ${l} : elle vient de ta connexion internet, elle peut donc être à 30 km.`,
    origineScelta: l => `Choisie par toi : ${l}. Tu peux la changer quand tu veux.`, origineRegione: 'Région choisie par toi. Tu peux la changer quand tu veux.',
    origineNessuna: 'Nous ne savons pas encore où tu es : utilise ta position ou indique ton NPA.', tornaIp: 'Revenir à la région de la connexion' },
  en: { cap: 'My postcode', regione: 'My region', campo: 'Enter your postcode or town', rapide: 'Quick picks', chiudi: 'Close', nonTrovato: 'Place not found in Switzerland or Italy', noGps: 'Your device could not find its location. Try again or enter your postcode.', fuori: 'You seem to be outside Switzerland: enter your postcode or town.', zona: 'Your region',
    usa: 'Use my location', usaSotto: 'Find your area in one tap', permessoPc: 'Your browser asks for permission: click “Allow”.', permessoTel: 'Your phone asks for permission: tap “Allow”.', serve: 'We only use it to show you news and events near you.',
    attesa: 'Waiting for your permission', attesaPc: 'Your browser opened a small window at the top, near the address bar: click “Allow”.', attesaTel: 'Answer the window on your phone and tap “Allow”.',
    posDispositivo: 'device location', mostra: 'Show news near me', bloccata: 'Location is blocked in your browser',
    passiPc: ['Click the icon to the left of the tuttoitalia.ch address', 'Next to “Location” choose “Allow”', 'Click “Unblocked, try again”'],
    passiTel: ['Open your browser settings and look for “Location”', 'Allow location for tuttoitalia.ch', 'Come back and tap “Unblocked, try again”'],
    riprova: 'Unblocked, try again', oppure: 'or enter your postcode', trova: 'Find my area',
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

function cerca(comuni: Comune[], q: string, lang: Lang): Posizione[] {
  const t = norm(q)
  if (t.length < 2) return []
  const cap = t.match(/^\d{2,4}/)?.[0]
  const nome = t.replace(/^\d{2,4}\s*/, '')
  const out: { p: Posizione; r: number; g: number }[] = []
  for (const [n, cant, lon, lat, caps] of comuni) {
    let r = -1
    let c = caps.split(' ')[0] || ''
    if (cap) {
      const trovato = caps.split(' ').find(x => x.startsWith(cap))
      if (!trovato || (nome && !nomiComune(n).some(nn => nn.startsWith(nome)))) continue
      c = trovato; r = trovato === cap ? 0 : 1
    } else r = rangoComune(n, t)
    if (r < 0) continue
    const z = zonaComune(cant, c)
    if (!z) continue
    out.push({ p: { z, lat, lon, label: `${c} ${nomeComuneIn(n, lang)}` }, r, g: caps.split(' ').length })
  }
  // a parità, prima le città grandi (più CAP): «Luce» propone Lucerna prima di Lucens
  return out.sort((a, b) => a.r - b.r || b.g - a.g || a.p.label.length - b.p.label.length).slice(0, 5).map(x => x.p)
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
  // Posizione del dispositivo: pronto, in attesa del permesso, bloccata
  const [gps, setGps] = useState<'pronto' | 'attesa' | 'bloccata'>('pronto')
  const [erroreGps, setErroreGps] = useState('')
  const [telefono, setTelefono] = useState(false)
  useEffect(() => { setTelefono(window.matchMedia('(pointer: coarse)').matches) }, [])
  const campo = useRef<HTMLInputElement>(null)

  useEffect(() => { caricaComuni().then(setComuni) }, [])
  // sul computer il cursore va subito nel campo; sul telefono no, la tastiera coprirebbe il pannello
  useEffect(() => { if (scheda === 'cap' && window.matchMedia('(min-width: 640px)').matches) campo.current?.focus() }, [scheda])
  const proposte = useMemo(() => cerca(comuni, testo, lang), [comuni, testo, lang])

  async function invia(e: FormEvent) {
    e.preventDefault()
    if (proposte[attivo]) { onPosizione(proposte[attivo]); return }
    if (!testo.trim() || occupato) return
    setOccupato(true); setErrore('')
    try { const p = await onCerca(testo); if (p) onPosizione(p); else setErrore(t.nonTrovato) }
    catch { setErrore(t.nonTrovato) } finally { setOccupato(false) }
  }

  // «Usa la mia posizione»: la richiesta parte subito nel tocco, senza await prima (su iPhone un await
  // fa perdere il gesto e la finestra «Consenti» non si apre). Se il permesso e' negato arriva
  // PERMISSION_DENIED e si mostrano i passi per sbloccarlo. Trovata la posizione, si applica subito.
  function usaPosizione() {
    setErroreGps('')
    if (!('geolocation' in navigator)) { setErroreGps(t.noGps); return }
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
        if (z) { setGps('pronto'); onPosizione({ z, lat: la, lon: lo, label: `${cap} ${meglio[0]}` }); return }
      }
      setGps('pronto'); setErroreGps(t.fuori)
    }, err => {
      if (err.code === err.PERMISSION_DENIED) setGps('bloccata')
      else { setGps('pronto'); setErroreGps(t.noGps) }
    }, { timeout: 20000, maximumAge: 600000 })
  }

  const sceltaRegione = zona !== 'italia'
  const link = 'min-h-8 font-sans text-[13.5px] font-medium text-ink underline-offset-2 hover:underline'

  return (
    <>
      {/* telefono: pagina oscurata dietro il pannello */}
      <div className="fixed inset-0 z-[89] bg-black/40 sm:hidden" onClick={onChiudi} aria-hidden />
      <div role="dialog" aria-label={t.zona}
        className="fixed inset-x-0 bottom-0 z-[90] max-h-[88vh] overflow-y-auto rounded-t-[22px] bg-card px-4 pt-2 pb-[calc(18px+env(safe-area-inset-bottom))] shadow-[0_-12px_40px_rgba(0,0,0,.18)]
          sm:absolute sm:inset-x-auto sm:bottom-auto sm:right-0 sm:top-[calc(100%+10px)] sm:z-30 sm:w-[360px] sm:max-h-none sm:overflow-visible sm:rounded-2xl sm:border sm:border-line sm:p-4 sm:shadow-[0_24px_60px_-24px_rgba(0,0,0,.3)]">
        <div className="mx-auto mb-2.5 h-1 w-9 rounded-full bg-line sm:hidden" aria-hidden />
        <div className="mb-3 flex items-center justify-between sm:hidden">
          <span className="font-sans font-bold text-[17px] tracking-[-.01em] text-ink">{t.zona}</span>
          <button type="button" onClick={onChiudi} aria-label={t.chiudi} className="grid h-8 w-8 place-items-center rounded-full bg-line/50 text-corpo">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>

        {/* 1. Posizione del dispositivo (variante B «Morbida», scelta da Cirano il 03.11.2026) */}
        {gps === 'pronto' && (
          <div>
            <button type="button" onClick={usaPosizione}
              className="grid w-full gap-2.5 rounded-2xl bg-gradient-to-br from-[#e9f3ed] to-card p-3.5 text-left shadow-[inset_0_0_0_1px_rgb(var(--line))] transition hover:shadow-[inset_0_0_0_1px_#0a7343] dark:from-[#0a7343]/20">
              <span className="flex items-center gap-2.5">
                <span aria-hidden className="grid h-[30px] w-[30px] flex-none place-items-center rounded-full bg-card text-[#0a7343] shadow-[0_1px_4px_rgba(0,0,0,.1)]">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M21 3 3 10.5l7.5 2.9L13.4 21z" /></svg>
                </span>
                <span className="font-sans font-semibold text-[15px] text-ink">{t.usa}</span>
              </span>
              <span className="block font-sans text-[13px] leading-snug text-corpo">{telefono ? t.permessoTel : t.permessoPc} {t.serve}</span>
              <span className="inline-flex h-8 items-center justify-self-start rounded-full bg-[#0a7343] px-3.5 font-sans text-[13px] font-semibold text-white">{t.trova}</span>
            </button>
            {erroreGps && <p role="alert" className="mt-2 px-0.5 font-sans text-[13px] leading-snug text-primary">{erroreGps}</p>}
          </div>
        )}
        {gps === 'attesa' && (
          <div role="status" className="rounded-2xl bg-gradient-to-br from-[#e9f3ed] to-card p-3.5 shadow-[inset_0_0_0_1px_rgb(var(--line))] dark:from-[#0a7343]/20">
            <p className="flex items-center gap-2.5 font-sans font-semibold text-[14.5px] text-[#0a5c36] dark:text-[#8fd6b0]">
              <span aria-hidden className="h-4 w-4 flex-none animate-spin rounded-full border-2 border-[#cfe5d8] border-t-[#0a7343]" />
              {t.attesa}
            </p>
            <p className="mt-1.5 font-sans text-[13px] leading-snug text-corpo">{telefono ? t.attesaTel : t.attesaPc}</p>
          </div>
        )}
        {gps === 'bloccata' && (
          <div role="alert" className="rounded-2xl bg-[#fff8ec] p-3.5 shadow-[inset_0_0_0_1px_#f0d7a8] dark:bg-[#e8b04b]/10 dark:shadow-[inset_0_0_0_1px_rgba(232,176,75,.35)]">
            <p className="flex items-center gap-2 font-sans font-semibold text-[14.5px] text-[#7a4a00] dark:text-[#f0c36d]">
              <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" className="flex-none"><circle cx="12" cy="12" r="9" /><path d="M5.6 5.6l12.8 12.8" /></svg>
              {t.bloccata}
            </p>
            <ol className="mt-2 grid list-decimal gap-1 pl-5 font-sans text-[13px] leading-snug text-ink">
              {(telefono ? t.passiTel : t.passiPc).map(x => <li key={x}>{x}</li>)}
            </ol>
            <button type="button" onClick={usaPosizione} className="mt-3 h-8 rounded-full bg-ink px-3.5 font-sans text-[13px] font-semibold text-[rgb(var(--bg))]">{t.riprova}</button>
          </div>
        )}

        {/* 2. In alternativa: CAP (con le città grandi) o regione */}
        <p className="mb-2 mt-4 font-sans text-[12.5px] font-semibold text-corpo first-letter:uppercase">{t.oppure}</p>

        {(scheda === 'cap' || !sceltaRegione) ? (
          <div>
            <form onSubmit={invia} className="relative">
              <label className="flex h-11 items-center gap-2 rounded-xl bg-line/40 pl-3 pr-1 focus-within:bg-card focus-within:shadow-[inset_0_0_0_1.5px_#0a7343]">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden className="flex-none text-corpo"><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4-4" /></svg>
                <span className="sr-only">{t.campo}</span>
                <input ref={campo} value={testo} onChange={e => { setTesto(e.target.value); setAttivo(0); setErrore('') }}
                  onKeyDown={e => {
                    if (e.key === 'ArrowDown') { e.preventDefault(); setAttivo(a => Math.min(a + 1, proposte.length - 1)) }
                    else if (e.key === 'ArrowUp') { e.preventDefault(); setAttivo(a => Math.max(a - 1, 0)) }
                  }}
                  inputMode="search" enterKeyHint="go" autoComplete="off" placeholder={t.campo} aria-autocomplete="list" aria-expanded={proposte.length > 0}
                  className="min-w-0 flex-1 bg-transparent font-sans text-[16px] font-medium text-ink outline-none placeholder:font-normal placeholder:text-corpo" />
                {testo.trim() && <button type="submit" disabled={occupato} className="h-9 rounded-lg bg-[#0a7343] px-3.5 font-sans text-[13px] font-semibold text-white disabled:opacity-50">OK</button>}
              </label>
              {proposte.length > 0 && (
                <ul role="listbox" className="mt-1.5 overflow-hidden rounded-xl border border-line bg-card">
                  {proposte.map((p, i) => (
                    <li key={p.label} role="option" aria-selected={i === attivo}>
                      <button type="button" onClick={() => onPosizione(p)}
                        className={`flex min-h-11 w-full items-center gap-2.5 border-b border-line/60 px-3 text-left font-sans text-[14.5px] text-ink last:border-0 ${i === attivo ? 'bg-line/40' : 'hover:bg-line/30'}`}>
                        <b className="min-w-[42px] font-semibold text-[#0a7343] dark:text-[#8fd6b0]">{p.label.split(' ')[0]}</b>{p.label.split(' ').slice(1).join(' ')}
                        <span className="ml-auto text-[12px] text-corpo">{p.z === 'italia' ? '' : ZONA_LABEL[p.z as Zona][lang]}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </form>
            {errore && <p className="mt-2 text-[13px] text-primary">{errore}</p>}
            <div className="mt-2.5 flex flex-wrap items-center gap-x-3.5 gap-y-0.5" aria-label={t.rapide}>
              {RAPIDE.map(r => (
                <button key={r.cap} type="button" onClick={() => onPosizione({ z: r.z, lat: r.lat, lon: r.lon, label: `${r.cap} ${r.nome[lang]}` })} className={link}>
                  {r.nome[lang]}
                </button>
              ))}
              {sceltaRegione && <button type="button" onClick={() => setScheda('regione')} className={`${link} text-[#0a7343] dark:text-[#8fd6b0]`}>{t.regione}</button>}
            </div>
          </div>
        ) : (
          <div className="grid gap-1.5">
            {ZONE.map(z => {
              const on = z === zona
              return (
                <button key={z} type="button" aria-pressed={on} onClick={() => onZona(z)}
                  className={`flex min-h-[52px] w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2 text-left transition ${on ? 'bg-[#e9f3ed] shadow-[inset_0_0_0_1.5px_#0a7343] dark:bg-[#0a7343]/20' : 'bg-line/30 hover:bg-line/50'}`}>
                  <span>
                    <span className="block font-sans font-semibold text-[14.5px] text-ink">{ZONA_LABEL[z][lang]}</span>
                    <span className="block font-sans text-[12px] text-corpo">{CITTA_ZONA[z][lang]}</span>
                  </span>
                  {on
                    ? <span aria-hidden className="grid h-5 w-5 flex-none place-items-center rounded-full bg-[#0a7343] text-white"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5"><path d="m5 12 5 5 9-10" /></svg></span>
                    : <span aria-hidden className="h-5 w-5 flex-none rounded-full border-[1.5px] border-line" />}
                </button>
              )
            })}
            <button type="button" onClick={() => setScheda('cap')} className={`${link} mt-1 justify-self-start text-[#0a7343] dark:text-[#8fd6b0]`}>{t.cap}</button>
          </div>
        )}

        {/* 3. Da dove viene la zona attuale */}
        <div className="mt-3.5 border-t border-line pt-3 font-sans text-[12.5px] leading-snug text-corpo">
          <p>{origine.tipo === 'ip' && origine.luogo ? t.origineIp(origine.luogo)
            : origine.tipo === 'scelta' && origine.luogo ? t.origineScelta(origine.luogo)
            : origine.tipo === 'regione' ? t.origineRegione : t.origineNessuna}</p>
          {(origine.tipo === 'scelta' || origine.tipo === 'regione') && (
            <button type="button" onClick={onAutomatica} className="mt-0.5 min-h-8 text-[#0a7343] underline underline-offset-2 dark:text-[#8fd6b0]">{t.tornaIp}</button>
          )}
        </div>
      </div>
    </>
  )
}
