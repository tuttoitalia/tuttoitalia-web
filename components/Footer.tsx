'use client'

import { usePathname } from 'next/navigation'
import LinkCasa from './LinkCasa'
import { NAV, UI, HOME_HREF, PUBBLICITA_HREF, type Lang } from '@/lib/i18n'
import { usePageLang } from '@/lib/usePageLang'
import { ACCESSO_MEMBRI } from '@/lib/flags'
import { personalizzaVoci, vociPagineScelte, pagineNuove } from '@/lib/impostazioni'

const SOCIAL = [
  { name: 'LinkedIn', href: 'https://www.linkedin.com/company/tuttoitalia-gmbh', d: 'M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45z' },
  { name: 'YouTube', href: 'https://www.youtube.com/tuttoitaliaweb', d: 'M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81zM9.55 15.57V8.43L15.82 12l-6.27 3.57z' },
  { name: 'Instagram', href: 'https://www.instagram.com/tuttoitalia_ch', d: 'M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.72 3.72 0 0 1-1.38-.9 3.72 3.72 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41 1.27-.06 1.65-.07 4.85-.07M12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63c-.79.3-1.46.72-2.13 1.38A5.9 5.9 0 0 0 .63 4.14C.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.3.79.72 1.46 1.38 2.13a5.9 5.9 0 0 0 2.13 1.38c.76.3 1.64.5 2.91.56 1.28.06 1.69.07 4.95.07s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56a5.9 5.9 0 0 0 2.13-1.38 5.9 5.9 0 0 0 1.38-2.13c.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91a5.9 5.9 0 0 0-1.38-2.13A5.9 5.9 0 0 0 19.86.63c-.76-.3-1.64-.5-2.91-.56C15.67.01 15.26 0 12 0zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm7.85-10.4a1.44 1.44 0 1 1-2.88 0 1.44 1.44 0 0 1 2.88 0z' },
  { name: 'Facebook', href: 'https://www.facebook.com/tuttoitalia', d: 'M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.09 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.7 4.53-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.09 24 18.1 24 12.07z' },
  { name: 'TikTok', href: 'https://www.tiktok.com/@tuttoitalia_ch', d: 'M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.3 0 .58.05.85.13V9.4a6.33 6.33 0 0 0-5.94 10.14 6.33 6.33 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-.43.02z' },
  { name: 'Pinterest', href: 'https://ch.pinterest.com/tuttoitalia_ch/', d: 'M12 0a12 12 0 0 0-4.37 23.17c-.1-.94-.2-2.4.04-3.44.22-.93 1.4-5.94 1.4-5.94s-.36-.71-.36-1.77c0-1.66.96-2.9 2.16-2.9 1.02 0 1.51.76 1.51 1.68 0 1.02-.65 2.55-.99 3.97-.28 1.19.6 2.16 1.77 2.16 2.12 0 3.76-2.24 3.76-5.47 0-2.86-2.06-4.86-5-4.86a5.18 5.18 0 0 0-5.4 5.19c0 1.03.4 2.13.89 2.73a.36.36 0 0 1 .08.34l-.33 1.36c-.05.22-.17.27-.4.16-1.5-.7-2.43-2.89-2.43-4.65 0-3.78 2.75-7.26 7.93-7.26 4.16 0 7.4 2.97 7.4 6.93 0 4.14-2.6 7.47-6.22 7.47-1.21 0-2.36-.63-2.75-1.38l-.75 2.85c-.27 1.04-1 2.35-1.49 3.14A12 12 0 1 0 12 0z' },
]

const LAB: Record<Lang, { membri: string; chi: string; pub: string; con: string; imp: string; priv: string; cond: string; agb: string; linee: string; paese: string; scrivici: string; lav: string; seg: string; arch: string }> = {
  it: { cond: "Condizioni d'uso", agb: 'Condizioni generali', membri: 'Registrati', chi: 'Chi siamo', pub: 'Pubblicità', con: 'Contatti', imp: 'Impressum', priv: 'Privacy', linee: 'Linee editoriali', paese: 'Svizzera', scrivici: 'scrivici', lav: 'Lavora con noi', seg: 'Segnala un evento', arch: 'Archivio' },
  de: { cond: 'Nutzungsbedingungen', agb: 'AGB', membri: 'Registrieren', chi: 'Über uns', pub: 'Werbung', con: 'Kontakt', imp: 'Impressum', priv: 'Datenschutz', linee: 'Redaktionelle Richtlinien', paese: 'Schweiz', scrivici: 'schreib uns', lav: 'Arbeite mit uns', seg: 'Event melden', arch: 'Archiv' },
  fr: { cond: "Conditions d'utilisation", agb: 'Conditions générales', membri: "S'inscrire", chi: 'À propos', pub: 'Publicité', con: 'Contact', imp: 'Impressum', priv: 'Confidentialité', linee: 'Principes éditoriaux', paese: 'Suisse', scrivici: 'écrivez-nous', lav: 'Travailler avec nous', seg: 'Signaler un événement', arch: 'Archives' },
  en: { cond: 'Terms of use', agb: 'General terms', membri: 'Register', chi: 'About us', pub: 'Advertising', con: 'Contact', imp: 'Impressum', priv: 'Privacy', linee: 'Editorial guidelines', paese: 'Switzerland', scrivici: 'write to us', lav: 'Work with us', seg: 'Report an event', arch: 'Archive' },
}

export default function Footer() {
  const lang = usePageLang()
  const isEventi = (usePathname() || '').startsWith('/eventi') // sul sottosito eventi i link al sito vanno su www (vedi LinkCasa)
  const home = HOME_HREF[lang]
  const t = LAB[lang]
  const linkC = 'text-white/50 hover:text-white/80 text-[17px] leading-[30px]'

  return (
    <footer className="bg-night pt-10 sm:pt-12 pb-[45px]">
      <div className="container-tt flex flex-col items-center text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo-footer.png" alt="tuttoItalia.ch" width={690} height={163} loading="lazy" className="h-14 sm:h-[70px] w-auto mb-10" />

        {/* rubriche (localizzate) */}
        <nav className="flex flex-wrap justify-center items-center gap-x-[17px] gap-y-1 mb-5">
          <LinkCasa esterno={isEventi} href={home} className="font-cooper font-medium text-[15px] leading-[30px] text-white hover:opacity-70">{UI[lang].home}</LinkCasa>
          {NAV[lang].map(r => (
            <LinkCasa esterno={isEventi} key={r.slug} href={r.href ?? `/rubrica/${r.slug}`} className="font-cooper font-medium text-[15px] leading-[30px] text-white hover:opacity-70 whitespace-nowrap">
              {r.label}
            </LinkCasa>
          ))}
        </nav>

        {/* link istituzionali (localizzati). Nomi, ordine, voci nascoste e pagine nuove si scelgono nella
            Regia del sito (Menu e pagine); senza scelte restano questi. Media Partner: URL assoluto,
            il packaging riscrive solo gli href relativi "/..." verso www. */}
        <div className="flex flex-wrap justify-center gap-x-4 mb-6">
          {personalizzaVoci([
            { id: 'chi-siamo', href: `${home}chi-siamo`, testo: t.chi },
            ...(ACCESSO_MEMBRI ? [{ id: 'membri', href: `${home}membri`, testo: t.membri }] : []),
            { id: 'pubblicita', href: PUBBLICITA_HREF[lang], testo: t.pub },
            { id: 'contatti', href: `${home}contatti`, testo: t.con },
            { id: 'lavora-con-noi', href: `${home}lavora-con-noi`, testo: t.lav },
            { id: 'segnala-evento', href: `${home}segnala-evento`, testo: t.seg },
            { id: 'media-partner', href: 'https://eventi.tuttoitalia.ch/mediapartner/', testo: 'Media Partner' },
            { id: 'archivio', href: `${home}archivio`, testo: t.arch },
            { id: 'linee-editoriali', href: `${home}linee-editoriali`, testo: t.linee },
            { id: 'impressum', href: `${home}impressum`, testo: t.imp },
            { id: 'privacy', href: `${home}privacy`, testo: t.priv },
            { id: 'condizioni', href: `${home}condizioni`, testo: t.cond },
            { id: 'condizioni-generali', href: `${home}condizioni-generali`, testo: t.agb },
            // pagine create nella Regia: in coda, col titolo della lingua (id «pagina:<slug>»)
            ...pagineNuove().map(p => ({ id: `pagina:${p.slug}`, href: `${home}pagina/${p.slug}`, testo: p.titolo[lang] || p.titolo.it || '' })),
          ], vociPagineScelte(lang), v => ({ id: v.id, href: v.href, testo: v.label })).map(v => (
            /^https?:/.test(v.href)
              ? <a key={v.id} href={v.href} className={linkC}>{v.testo}</a>
              : <LinkCasa key={v.id} esterno={isEventi} href={v.href} className={linkC}>{v.testo}</LinkCasa>
          ))}
        </div>

        {/* social */}
        <div className="flex justify-center gap-2.5 mb-2">
          {SOCIAL.map(s => (
            <a key={s.name} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.name}
              className="w-9 h-9 rounded-full border border-white/40 flex items-center justify-center text-white hover:bg-white/10 transition-colors">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d={s.d} /></svg>
            </a>
          ))}
        </div>

        {/* copyright */}
        <div className="mt-12 font-cooper font-medium text-[15px] leading-[30px] text-[#b8b8b8]">
          © Copyright Tuttoitalia GmbH • Hermetschloostrasse 77, 8048 Zürich, {t.paese} •{' '}
          <a href="tel:+41445063052" className="hover:text-white">+41 (0)44 506 30 52</a> •{' '}
          <a href="https://www.tuttoitalia.ch" className="hover:text-white">www.tuttoitalia.ch</a>
        </div>
      </div>
    </footer>
  )
}
