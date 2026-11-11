// Invito a lasciare una recensione su Google nelle pagine di ringraziamento (Cirano, 11.11.2026, soluzione 2):
// membership attivata, iscrizione alla newsletter, partecipazione a un concorso, prima segnalazione di un evento.
// Stesso invito per tutti, nessun premio in cambio (regole di Google). Senza link (lib/recensione.ts) non compare.
import { GOOGLE_RECENSIONE } from '@/lib/recensione'

type L = 'it' | 'de' | 'fr' | 'en'
const T: Record<L, { q: string; t: string; b: string }> = {
  it: { q: 'Ci lasci due righe su Google?', t: 'Un minuto, senza registrarti da nessuna parte. Aiuta altri italiani in Svizzera a trovarci.', b: 'Scrivi una recensione' },
  de: { q: 'Schreibst du uns ein paar Zeilen auf Google?', t: 'Eine Minute, ohne dich irgendwo zu registrieren. So finden uns weitere Italienerinnen und Italiener in der Schweiz.', b: 'Bewertung schreiben' },
  fr: { q: 'Tu nous laisses deux lignes sur Google ?', t: 'Une minute, sans t’inscrire nulle part. Cela aide d’autres Italiens de Suisse à nous trouver.', b: 'Écrire un avis' },
  en: { q: 'Would you leave us a few lines on Google?', t: 'It takes a minute and you don’t need to sign up anywhere. It helps other Italians in Switzerland find us.', b: 'Write a review' },
}

export default function RecensioneGoogle({ lang, scuro = false, className = '' }: { lang: string; scuro?: boolean; className?: string }) {
  if (!GOOGLE_RECENSIONE) return null
  const t = T[(lang as L)] || T.it
  return (
    <div className={`rounded-2xl p-4 sm:p-5 flex flex-wrap items-center gap-x-5 gap-y-3 ${scuro ? 'bg-white/10 text-white' : 'border border-line bg-card'} ${className}`}>
      <div className="min-w-0 flex-1 basis-[240px]">
        <p className={`font-sans font-bold text-[16px] leading-tight ${scuro ? 'text-white' : 'text-ink'}`}>
          <span aria-hidden className="mr-2 tracking-[2px] text-[#f2a900]">★★★★★</span>{t.q}
        </p>
        <p className={`mt-1 font-sans text-[14px] leading-5 ${scuro ? 'text-white/80' : 'text-meta'}`}>{t.t}</p>
      </div>
      <a href={GOOGLE_RECENSIONE} target="_blank" rel="noopener"
        className={`inline-flex h-[42px] items-center rounded-full px-5 font-sans text-[14.5px] font-bold ${scuro ? 'bg-white text-[#0b5a2d]' : 'bg-[#0a7343] text-white'}`}>{t.b}</a>
    </div>
  )
}
