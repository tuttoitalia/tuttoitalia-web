'use client'

import Link from '@/components/Link'
import { useSearchParams } from 'next/navigation'
import DiventaMembro from '@/components/DiventaMembro'
import { HOME_HREF, type Lang } from '@/lib/i18n'

// Pagina a cui porta il bottone «Crea il tuo account» della mail di benvenuto
// della newsletter (?t=<invito firmato>&lang=). Stesso aspetto del popup Area membri.
const T: Record<Lang, { eyebrow: string; linkNonValido: string; home: string }> = {
  it: { eyebrow: 'Account Tuttoitalia', linkNonValido: 'Link non valido o incompleto.', home: 'Torna alla home' },
  de: { eyebrow: 'Tuttoitalia-Konto', linkNonValido: 'Ungültiger oder unvollständiger Link.', home: 'Zur Startseite' },
  fr: { eyebrow: 'Compte Tuttoitalia', linkNonValido: 'Lien invalide ou incomplet.', home: "Retour à l'accueil" },
  en: { eyebrow: 'Tuttoitalia account', linkNonValido: 'Invalid or incomplete link.', home: 'Back to home' },
}

export default function AttivaClient() {
  const sp = useSearchParams()
  const invito = sp.get('t') || ''
  const lang = ((['it', 'de', 'fr', 'en'].includes(sp.get('lang') || '') ? sp.get('lang') : 'it') as Lang)
  const t = T[lang]

  return (
    <main className="container-tt py-10 sm:py-16 min-h-[60vh] flex justify-center">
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
