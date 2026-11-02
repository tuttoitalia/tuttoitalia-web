'use client'

import { usePathname } from 'next/navigation'
import NewsletterForm from '@/components/NewsletterForm'
import { HOME_HREF, type Lang } from '@/lib/i18n'
import { usePageLang } from '@/lib/usePageLang'

// Sezione newsletter scura sopra il footer, su TUTTE le pagine del sito.
// Sulle home la mostra già HomeLocale (con l'interruttore blocchi.newsletter
// del gestionale), quindi qui la saltiamo per non averla due volte.
const TESTI: Record<Lang, { titolo: string; testo: string }> = {
  it: { titolo: 'Iscriviti alla nostra newsletter', testo: 'Ricevi una sintesi mensile delle nostre storie più importanti direttamente nella tua casella di posta.' },
  de: { titolo: 'Abonniere unseren Newsletter', testo: 'Erhalte monatlich eine Zusammenfassung unserer wichtigsten Geschichten direkt in dein Postfach.' },
  fr: { titolo: 'Abonne-toi à notre newsletter', testo: 'Reçois chaque mois un résumé de nos histoires les plus importantes directement dans ta boîte mail.' },
  en: { titolo: 'Subscribe to our newsletter', testo: 'Receive a monthly digest of our most important stories straight to your inbox.' },
}

const HOME = new Set(Object.values(HOME_HREF).flatMap(h => [h, h.replace(/\/$/, '') || '/']))

export default function NewsletterSezione() {
  const lang = usePageLang()
  const path = usePathname() || ''
  // home: c'è già; pagine di accesso: il modulo distrarrebbe dal passo da finire
  if (HOME.has(path) || /^\/(attiva-account|reset-password)\/?$/.test(path)) return null
  const t = TESTI[lang]

  return (
    // Su telefono il blocco respirava troppo: 80px di stacco sopra e 40 sotto il
    // testo spingevano il modulo fuori dalla prima schermata. Da `sm` in su resta
    // com'era.
    <section className="bg-night pt-12 pb-10 sm:pt-20 sm:pb-12">
      <div className="container-tt">
        <div className="max-w-[635px] mx-auto text-center">
          <h2 className="font-cooper font-bold text-white text-[30px] leading-9 sm:text-[48px] sm:leading-[55px] tracking-[-.02em] mb-3 sm:mb-4">{t.titolo}</h2>
          <p className="font-sans font-light text-white/90 text-[17px] sm:text-[20px] leading-7 mb-7 sm:mb-10 max-w-[520px] mx-auto">{t.testo}</p>
          <NewsletterForm lang={lang} />
        </div>
      </div>
    </section>
  )
}
