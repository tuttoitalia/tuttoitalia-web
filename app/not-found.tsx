'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { NAV, HOME_HREF, langFromPath, type Lang } from '@/lib/i18n'

// Pagina 404 in stile sito (come conisvizzera.ch): logo, 404 grande, titolo,
// bottone "torna alla home" e una griglia di pagine suggerite. È un client
// component così può leggere la lingua dal percorso (l'export statico genera
// UN solo 404.html: la lingua viene rilevata lato client e i testi cambiano).
const T: Record<Lang, {
  eyebrow: string; titolo: string; sotto: string; home: string; suggerite: string
  cerca: string; contatto: string
}> = {
  it: { eyebrow: 'Errore 404', titolo: 'Pagina non trovata', sotto: 'La pagina che cerchi non esiste o è stata spostata.', home: 'Torna alla home', suggerite: 'Forse cercavi una di queste pagine', cerca: 'Cerca nel sito', contatto: 'Se sei arrivato da un link, scrivici a' },
  de: { eyebrow: 'Fehler 404', titolo: 'Seite nicht gefunden', sotto: 'Die gesuchte Seite existiert nicht oder wurde verschoben.', home: 'Zur Startseite', suggerite: 'Vielleicht suchst du eine dieser Seiten', cerca: 'Auf der Seite suchen', contatto: 'Wenn du über einen Link hierhergekommen bist, schreib uns an' },
  fr: { eyebrow: 'Erreur 404', titolo: 'Page introuvable', sotto: "La page que vous cherchez n'existe pas ou a été déplacée.", home: "Retour à l'accueil", suggerite: 'Vous cherchiez peut-être une de ces pages', cerca: 'Rechercher sur le site', contatto: 'Si vous êtes arrivé via un lien, écrivez-nous à' },
  en: { eyebrow: 'Error 404', titolo: 'Page not found', sotto: "The page you're looking for doesn't exist or has moved.", home: 'Back to home', suggerite: 'Maybe you were looking for one of these', cerca: 'Search the site', contatto: 'If you arrived from a link, write to us at' },
}
const HOME_LABEL: Record<Lang, string> = { it: 'Home', de: 'Startseite', fr: 'Accueil', en: 'Home' }

export default function NotFound() {
  const [lang, setLang] = useState<Lang>('it')
  useEffect(() => { setLang(langFromPath(window.location.pathname)) }, [])

  const t = T[lang]
  const home = HOME_HREF[lang]
  // Home + prime 4 rubriche + ricerca = 6 riquadri (come conisvizzera)
  const rubriche = NAV[lang].slice(0, 4)
  const suggeriti = [
    { label: HOME_LABEL[lang], href: home },
    ...rubriche.map(r => ({ label: r.label, href: `/rubrica/${r.slug}` })),
    { label: t.cerca, href: '/ricerca' },
  ]

  return (
    <main className="container-tt py-16 sm:py-24 min-h-[70vh] flex flex-col items-center text-center">
      {/* logo: verde/rosso di giorno, due grigi di notte */}
      <Link href={home} aria-label="tuttoItalia.ch" className="inline-block mb-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.svg" alt="tuttoItalia.ch" className="h-9 sm:h-11 w-auto block dark:hidden" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo-notte.png" alt="tuttoItalia.ch" className="h-9 sm:h-11 w-auto hidden dark:block" />
      </Link>

      <div className="uppercase-cat !no-underline text-primary">{t.eyebrow}</div>
      <div className="font-cooper font-bold text-ink text-[86px] sm:text-[120px] leading-none mt-1">404</div>
      <h1 className="font-cooper font-bold text-ink text-[26px] sm:text-[34px] mt-2">{t.titolo}</h1>
      <p className="font-sans text-[16px] sm:text-[18px] text-corpo mt-3 max-w-[520px]">{t.sotto}</p>

      <Link href={home} className="btn-red mt-7 inline-block">{t.home}</Link>

      <div className="w-full max-w-[720px] mt-12 pt-8 border-t border-line">
        <div className="meta-text mb-4">{t.suggerite}</div>
        <div className="grid sm:grid-cols-2 gap-3">
          {suggeriti.map(s => (
            <Link key={s.href + s.label} href={s.href}
              className="flex items-center justify-between rounded-lg border border-line bg-card px-4 py-3 text-left font-cooper font-semibold text-[15px] text-ink hover:border-primary hover:text-primary transition-colors">
              <span>{s.label}</span>
              <span aria-hidden className="text-meta">›</span>
            </Link>
          ))}
        </div>
      </div>

      <p className="meta-text mt-8">
        {t.contatto} <a href="mailto:info@tuttoitalia.ch" className="text-primary underline underline-offset-2">info@tuttoitalia.ch</a>
      </p>
    </main>
  )
}
