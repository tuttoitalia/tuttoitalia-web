'use client'
// Area membri, scheda Profilo: foto profilo e interruttore «Mostra agli altri membri quando sono
// online» (Cirano, 25.10.2026). La foto va nel bucket community/membri/<id>/ (api community/foto),
// poi il gestionale la salva sul profilo (api pubblico/presenza, lib/presenza.ts).
import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { langFromPath, type Lang } from '@/lib/i18n'
import { leggiMembro } from '@/lib/membro'
import { caricaFoto } from '@/lib/community'
import { profiloSalvato, salvaProfilo, type ProfiloMembro } from '@/lib/presenza'
import Avatar from '@/components/Avatar'
import RitaglioFoto from './RitaglioFoto'

const T: Record<Lang, { titolo: string; sotto: string; carica: string; cambia: string; togli: string; mostra: string; mostraSub: string; err: string; attesa: string; caricando: string }> = {
  it: { titolo: 'Foto profilo', sotto: 'La vedono gli altri membri accanto ai tuoi commenti e nei messaggi.', carica: 'Carica una foto', cambia: 'Cambia foto', togli: 'Togli la foto', mostra: 'Mostra agli altri membri quando sono online', mostraSub: 'Se lo spegni, non vedi nemmeno tu lo stato degli altri.', err: 'Foto non salvata, riprova.', attesa: 'Funzione in attivazione, riprova tra poco.', caricando: 'Caricamento…' },
  de: { titolo: 'Profilbild', sotto: 'Andere Mitglieder sehen es neben Ihren Kommentaren und in den Nachrichten.', carica: 'Foto hochladen', cambia: 'Foto ändern', togli: 'Foto entfernen', mostra: 'Anderen Mitgliedern zeigen, wenn ich online bin', mostraSub: 'Wenn Sie es ausschalten, sehen auch Sie den Status der anderen nicht.', err: 'Foto nicht gespeichert, bitte erneut versuchen.', attesa: 'Funktion wird aktiviert, bitte später erneut versuchen.', caricando: 'Wird hochgeladen…' },
  fr: { titolo: 'Photo de profil', sotto: 'Les autres membres la voient à côté de vos commentaires et dans les messages.', carica: 'Ajouter une photo', cambia: 'Changer la photo', togli: 'Retirer la photo', mostra: 'Montrer aux autres membres quand je suis en ligne', mostraSub: 'Si vous le désactivez, vous ne voyez pas non plus le statut des autres.', err: 'Photo non enregistrée, réessayez.', attesa: 'Fonction en cours d’activation, réessayez bientôt.', caricando: 'Envoi…' },
  en: { titolo: 'Profile photo', sotto: 'Other members see it next to your comments and in messages.', carica: 'Upload a photo', cambia: 'Change photo', togli: 'Remove photo', mostra: 'Show other members when I am online', mostraSub: 'If you turn it off, you will not see the status of others either.', err: 'Photo not saved, please try again.', attesa: 'Feature being activated, please try again shortly.', caricando: 'Uploading…' },
}

export default function FotoProfilo({ nome }: { nome: string }) {
  const L = langFromPath(usePathname() || '/') as Lang
  const t = T[L] || T.it
  const [p, setP] = useState<ProfiloMembro | null>(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const input = useRef<HTMLInputElement>(null)
  // la foto scelta si ritaglia prima di caricarla (RitaglioFoto, 28.10.2026)
  const [daRitagliare, setDaRitagliare] = useState<File | null>(null)

  useEffect(() => {
    setP(profiloSalvato())
    const su = (e: Event) => setP((e as CustomEvent).detail as ProfiloMembro | null)
    window.addEventListener('profilo-membro', su)
    return () => window.removeEventListener('profilo-membro', su)
  }, [])

  const token = () => leggiMembro()?.token || ''

  function scegli(f: File | undefined) {
    if (input.current) input.current.value = ''
    if (f) { setErr(''); setDaRitagliare(f) }
  }
  async function carica(f: File) {
    setDaRitagliare(null)
    setBusy(true); setErr('')
    try {
      const url = await caricaFoto(f, 'membri')
      if (!(await salvaProfilo(token(), { foto: url }))) setErr(p ? t.err : t.attesa)
    } catch { setErr(t.err) } finally { setBusy(false); if (input.current) input.current.value = '' }
  }
  async function togli() {
    setBusy(true); setErr('')
    if (!(await salvaProfilo(token(), { foto: null }))) setErr(t.err)
    setBusy(false)
  }

  const btn = 'rounded-full border border-line px-4 py-2 font-sans text-[14px] font-semibold text-ink hover:border-[#0a7343] hover:text-[#0a7343] disabled:opacity-50'
  return (
    <section className="rounded-[20px] border border-line bg-card overflow-hidden">
      <div className="px-5 sm:px-6 pt-5 pb-3">
        <h2 className="font-cooper font-semibold text-[19px] text-ink">{t.titolo}</h2>
        <p className="font-sans text-[14px] text-meta mt-0.5">{t.sotto}</p>
      </div>
      <div className="flex flex-wrap items-center gap-4 px-5 sm:px-6 pb-5">
        <Avatar nome={nome} foto={p?.foto} stato={p?.mostraOnline === false ? null : 'online'} size={72} />
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btn} disabled={busy} onClick={() => input.current?.click()}>
            {busy ? t.caricando : p?.foto ? t.cambia : t.carica}
          </button>
          {p?.foto && <button type="button" className={btn} disabled={busy} onClick={togli}>{t.togli}</button>}
        </div>
        <input ref={input} type="file" accept="image/*" className="hidden" onChange={e => scegli(e.target.files?.[0])} />
        {daRitagliare && <RitaglioFoto file={daRitagliare} lang={L} onAnnulla={() => setDaRitagliare(null)} onFatto={carica} />}
      </div>
      {err && <p className="px-5 sm:px-6 pb-4 font-sans text-[14px] text-[#b91c1c]">{err}</p>}
      {p && (
        <label className="flex items-center justify-between gap-4 px-5 sm:px-6 py-4 border-t border-line cursor-pointer">
          <span>
            <span className="block font-sans text-[15px] text-ink">{t.mostra}</span>
            <span className="block font-sans text-[13px] text-meta">{t.mostraSub}</span>
          </span>
          <input type="checkbox" checked={p.mostraOnline} onChange={e => salvaProfilo(token(), { mostraOnline: e.target.checked })} className="w-5 h-5 accent-[#0a7343] flex-none" />
        </label>
      )}
    </section>
  )
}
