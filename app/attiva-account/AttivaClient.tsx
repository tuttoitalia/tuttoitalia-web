'use client'

import Link from '@/components/Link'
import { useSearchParams } from 'next/navigation'
import DiventaMembro from '@/components/DiventaMembro'
import { HOME_HREF, type Lang } from '@/lib/i18n'

// Pagina a cui porta il bottone «Crea il tuo account» della mail di benvenuto
// della newsletter (?t=<invito firmato>&lang=). Stesso aspetto del popup Area membri.
const T: Record<Lang, { eyebrow: string; linkNonValido: string; home: string; confermata: string; confermataSotto: string }> = {
  it: { eyebrow: 'Account Tuttoitalia', linkNonValido: 'Link non valido o incompleto.', home: 'Torna alla home', confermata: 'Iscrizione alla newsletter confermata', confermataSotto: 'Ora ti manca solo la password e diventi membro.' },
  de: { eyebrow: 'Tuttoitalia-Konto', linkNonValido: 'Ungültiger oder unvollständiger Link.', home: 'Zur Startseite', confermata: 'Newsletter-Anmeldung bestätigt', confermataSotto: 'Jetzt fehlt nur noch das Passwort und du bist Mitglied.' },
  fr: { eyebrow: 'Compte Tuttoitalia', linkNonValido: 'Lien invalide ou incomplet.', home: "Retour à l'accueil", confermata: 'Inscription à la newsletter confirmée', confermataSotto: 'Il ne vous manque plus que le mot de passe pour devenir membre.' },
  en: { eyebrow: 'Tuttoitalia account', linkNonValido: 'Invalid or incomplete link.', home: 'Back to home', confermata: 'Newsletter subscription confirmed', confermataSotto: 'Now just choose a password and become a member.' },
}

export default function AttivaClient() {
  const sp = useSearchParams()
  const invito = sp.get('t') || ''
  const lang = ((['it', 'de', 'fr', 'en'].includes(sp.get('lang') || '') ? sp.get('lang') : 'it') as Lang)
  const t = T[lang]
  // arrivo dal link di conferma della newsletter (doppio opt-in, 18.11.2026)
  const daNewsletter = sp.get('nl') === '1'

  return (
    <main className="container-tt py-10 sm:py-16 min-h-[60vh] flex flex-col items-center">
      {daNewsletter && invito && (
        <div className="notte-auto w-full max-w-[560px] mb-5 flex items-center gap-4 rounded-2xl border border-[#b7dfc6] bg-[#eaf6ef] px-5 py-4">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#007a3d]">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
          </span>
          <div className="font-sans">
            <div className="text-[17px] font-bold text-[#0b5e30]">{t.confermata}</div>
            <div className="text-[15px] text-[#1f4d33]">{t.confermataSotto}</div>
          </div>
        </div>
      )}
      <div className="notte-auto w-full max-w-[560px] rounded-3xl overflow-hidden shadow-xl border border-line bg-white">
        <div className="px-6 pt-7 pb-6 text-center" style={{ background: 'linear-gradient(135deg, #0b5e30 0%, #007a3d 100%)' }}>
          <span className="inline-block bg-white rounded-2xl shadow-md px-6 py-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.svg" alt="tuttoItalia.ch" width={170} height={38} className="h-[34px] w-auto" />
          </span>
          <div className="mt-3 font-sans font-semibold uppercase tracking-[.12em] text-[13px] text-white/90">{t.eyebrow}</div>
        </div>
        <div className="px-6 sm:px-8 pt-7 pb-8">
          {invito ? (
            <DiventaMembro invito={invito} lang={lang} variante="chiaro" />
          ) : (
            <p className="font-sans text-[15px] text-[#2b2b2b]">{t.linkNonValido} <Link href={HOME_HREF[lang]} className="text-[#007a3d] underline underline-offset-2">{t.home}</Link></p>
          )}
        </div>
      </div>
    </main>
  )
}
