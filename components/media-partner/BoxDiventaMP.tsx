import { posterMediaPartner } from '@/lib/media-partner-poster'

// Riquadro che porta all'area riservata «Diventa Media Partner» (Cirano, 22.10.2026: «la gente deve
// poterci arrivare con facilità»). Sta in Chi siamo e in Pubblicità, nelle 4 lingue, con le
// locandine vere degli eventi di cui siamo Official Media Partner. I «!» battono le regole generiche
// di app/pubblicita/pubblicita.css (.padv h2, .padv a).
type Lang = 'it' | 'de' | 'fr' | 'en'
const PREF: Record<Lang, string> = { it: '', de: '/de', fr: '/fr', en: '/en' }

const T: Record<Lang, { pill: string; h: string; p: string; punti: string[]; cta: string; nota: string; breve: string }> = {
  it: {
    pill: 'Per promoter e organizzatori', h: 'Organizzi un evento? TuttoItalia può esserne il Media Partner',
    p: 'Gli eventi di cui siamo Media Partner passano davanti a tutti: locandina in evidenza nel calendario, scheda in oro, bottone biglietti dedicato, articoli in quattro lingue.',
    punti: ['Tutti i posti del sito dove il tuo evento si vede di più', 'Come appare sul computer e sul telefono', 'Presentazione in PDF da scaricare'],
    cta: 'Scopri i vantaggi', nota: 'Area riservata a promoter e agenzie: l\'accesso si chiede in un minuto.', breve: 'Organizzi un evento? Scopri l\'area Media Partner',
  },
  de: {
    pill: 'Für Veranstalter und Organisatoren', h: 'Sie organisieren ein Event? TuttoItalia kann sein Media Partner sein',
    p: 'Events, deren Media Partner wir sind, stehen vor allen anderen: Plakat im Fokus des Kalenders, goldene Eventseite, eigener Ticket-Button, Artikel in vier Sprachen.',
    punti: ['Alle Stellen der Website, an denen Ihr Event am meisten auffällt', 'So sieht es auf dem Computer und auf dem Handy aus', 'Präsentation als PDF zum Herunterladen'],
    cta: 'Vorteile entdecken', nota: 'Geschützter Bereich für Veranstalter und Agenturen: Zugang in einer Minute beantragt.', breve: 'Sie organisieren ein Event? Zum Media-Partner-Bereich',
  },
  fr: {
    pill: 'Pour promoteurs et organisateurs', h: 'Vous organisez un événement ? TuttoItalia peut en être le Media Partner',
    p: 'Les événements dont nous sommes Media Partner passent devant tous les autres : affiche à la une de l\'agenda, fiche en or, bouton billets dédié, articles en quatre langues.',
    punti: ['Tous les emplacements du site où votre événement se voit le plus', 'Son apparence sur ordinateur et sur mobile', 'Présentation en PDF à télécharger'],
    cta: 'Découvrir les avantages', nota: 'Espace réservé aux promoteurs et agences : l\'accès se demande en une minute.', breve: 'Vous organisez un événement ? Découvrez l\'espace Media Partner',
  },
  en: {
    pill: 'For promoters and organisers', h: 'Organising an event? TuttoItalia can be its Media Partner',
    p: 'Events we are Media Partner of come first: featured poster in the calendar, gold event page, a dedicated tickets button, articles in four languages.',
    punti: ['Every place on the site where your event stands out most', 'How it looks on desktop and on mobile', 'Downloadable PDF presentation'],
    cta: 'Discover the benefits', nota: 'Restricted area for promoters and agencies: request access in a minute.', breve: 'Organising an event? Visit the Media Partner area',
  },
}

export const linkDiventaMP = (lang: Lang) => `${PREF[lang] || ''}/diventa-media-partner`
export const testoBreveMP = (lang: Lang) => (T[lang] || T.it).breve

export default function BoxDiventaMP({ lang, className = '' }: { lang: Lang; className?: string }) {
  const t = T[lang] || T.it
  const { poster } = posterMediaPartner(3)
  const href = linkDiventaMP(lang)
  return (
    <section className={`relative overflow-hidden rounded-[22px] bg-[#121212] text-white grid gap-6 p-6 sm:p-9 md:grid-cols-[1.3fr_1fr] items-center ${className}`}>
      <div className="relative z-[1] min-w-0">
        <p className="font-barlow font-bold uppercase tracking-[.1em] text-[14px] text-[#f2c84b]">★ {t.pill}</p>
        <h2 className="!m-0 !mt-2 !max-w-none !normal-case !font-sans !font-black tracking-[-.02em] !text-[24px] sm:!text-[32px] !leading-[1.1] [text-wrap:balance] !text-white">{t.h}</h2>
        <p className="font-sans text-[15.5px] leading-[1.55] text-[#e2ddd0] mt-3 max-w-[58ch]">{t.p}</p>
        <ul className="mt-3 grid gap-1.5">
          {t.punti.map(x => <li key={x} className="flex gap-2 font-sans text-[14.5px] text-[#e2ddd0]"><span className="text-[#f2c84b] flex-none">✓</span>{x}</li>)}
        </ul>
        <a href={href} className="mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-br from-[#f2c84b] to-[#c98f0e] px-6 py-3 font-sans font-bold text-[15px] !text-[#241800] hover:brightness-95">{t.cta} <span aria-hidden>›</span></a>
        <p className="font-sans text-[13px] text-[#b9b2a0] mt-2.5">{t.nota}</p>
      </div>
      {poster.length > 0 && (
        <a href={href} aria-hidden tabIndex={-1} className="relative h-[220px] sm:h-[280px] block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {poster.slice(0, 3).map((p, i) => <img key={i} src={p.src} alt="" loading="lazy" className={`absolute w-[46%] aspect-[4/5] object-cover rounded-xl shadow-[0_14px_34px_rgba(0,0,0,.45)] ${i === 0 ? 'left-[2%] top-[14%] -rotate-[7deg]' : i === 1 ? 'left-[27%] top-0 z-[2] outline outline-[3px] outline-[#d9a520]' : 'left-[52%] top-[14%] rotate-[6deg]'}`} />)}
        </a>
      )}
    </section>
  )
}
