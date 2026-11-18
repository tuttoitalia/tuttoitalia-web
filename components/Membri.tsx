'use client'

import { useEffect, useState } from 'react'
import type { Lang } from '@/lib/i18n'
import { HOME_HREF } from '@/lib/i18n'
import { leggiMembro, type Membro } from '@/lib/membro'
import Piani from '@/components/membership/Piani'
import Edizioni from '@/components/membership/Edizioni'
import Tessera from '@/components/membership/Tessera'
import { TM } from '@/components/membership/testi'
import { ID_BETA, BollinoBeta } from '@/lib/servizi-beta'

// Pagina informativa /membri: cosa si ottiene registrandosi e i piani della membership (Piani).
// Un servizio non ancora pronto si segna con `presto: true` (etichetta "In arrivo").
type Servizio = { k: string; icona: string; presto?: boolean }
// pagina del servizio (relativa alla home della lingua); account = area membri
const LINK: Record<string, string> = {
  profilo: 'account', salvati: 'account', commenti: 'ultime-news', concorsi: 'account?tab=concorsi', newsletter: 'account?tab=newsletter', votazioni: 'account?tab=newsletter',
  incontri: 'incontri', lavoro: 'lavoro', mercatino: 'mercatino', biglietti: 'biglietti', immobiliare: 'immobiliare', sport: 'sport-coni',
  benessere: 'benessere', alimentazione: 'alimentazione', beauty: 'beauty',
}
const GRUPPI: { k: 'account' | 'community' | 'stile'; servizi: Servizio[] }[] = [
  { k: 'account', servizi: [
    { k: 'profilo', icona: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-3.87 3.58-7 8-7s8 3.13 8 7' },
    { k: 'salvati', icona: 'M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z' },
    { k: 'commenti', icona: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' },
    { k: 'concorsi', icona: 'M20 12v10H4V12M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z' },
    { k: 'newsletter', icona: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 6l-10 7L2 6' },
    { k: 'votazioni', icona: 'M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11' },
  ] },
  { k: 'community', servizi: [
    { k: 'incontri', icona: 'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z' },
    { k: 'lavoro', icona: 'M4 7h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zM16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16' },
    { k: 'mercatino', icona: 'M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82zM7 7h.01' },
    { k: 'biglietti', icona: 'M2 9a3 3 0 0 0 0 6v3a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-3a3 3 0 0 0 0-6V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2zM13 5v2M13 17v2M13 11v2' },
    { k: 'immobiliare', icona: 'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 22V12h6v10' },
    { k: 'sport', icona: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10zM2 12h20' },
  ] },
  { k: 'stile', servizi: [
    { k: 'benessere', icona: 'M22 12h-4l-3 9L9 3l-3 9H2' },
    { k: 'alimentazione', icona: 'M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zM21 15v7' },
    { k: 'beauty', icona: 'M12 22c4-3 7-6.5 7-11a7 7 0 0 0-14 0c0 4.5 3 8 7 11zM12 14a3 3 0 1 0 0-6 3 3 0 0 0 0 6z' },
  ] },
]

type Testi = {
  kicker: string; titolo: string; intro: string; statN: string; statL: string
  ctaReg: string; ctaAccount: string; ctaPiani: string; attivo: string; presto: string
  gruppi: Record<'account' | 'community' | 'stile', { titolo: string; sub: string }>
  servizi: Record<string, [string, string]>
  faqH: string; faq: [string, string][]
  finaleH: string; finaleP: string
}

const T: Record<Lang, Testi> = {
  it: {
    kicker: 'Area membri', titolo: 'Registrati a tuttoItalia.ch',
    intro: 'Con un account gratuito entri nella community degli italiani in Svizzera: incontri, lavoro, mercatino, casa in Italia, concorsi e newsletter. Tutto in un unico account.',
    statN: "57'200", statL: 'membri fanno già parte della community',
    ctaReg: 'Registrati gratis', ctaAccount: 'Vai al tuo account', ctaPiani: 'Confronta i piani', attivo: 'Disponibile', presto: 'In arrivo',
    gruppi: {
      account: { titolo: 'Subito disponibili', sub: 'Li usi dal primo giorno, appena crei il tuo account.' },
      community: { titolo: 'Servizi per la community', sub: 'Gratuiti per chi è registrato. Ogni annuncio e ogni profilo viene controllato dalla redazione.' },
      stile: { titolo: 'Stile di vita', sub: 'Contenuti e guide per vivere bene alla maniera italiana.' },
    },
    servizi: {
      profilo: ['Il tuo profilo', 'Un solo account per tutto tuttoItalia.ch: nome, email e preferenze in un posto solo.'],
      salvati: ['Articoli salvati', 'Salva gli articoli che ti interessano e ritrovali quando vuoi dal tuo account.'],
      commenti: ['Commenti e opinioni', 'Di\' la tua sotto gli articoli, rispondi agli altri lettori e partecipa ai sondaggi della redazione.'],
      concorsi: ['Concorsi e premi', 'Partecipa gratis e vinci biglietti per concerti, viaggi ed esperienze. Nel tuo account trovi lo storico con gli esiti.'],
      newsletter: ['Newsletter settimanale', 'Ogni settimana le notizie e gli eventi più importanti per gli italiani in Svizzera.'],
      votazioni: ['Avvisi elezioni e votazioni', 'Ti avvisiamo quando si vota nel tuo comune di origine: comunali, regionali e referendum.'],
      incontri: ['Incontri', 'Conosci italiane e italiani che vivono in Svizzera. Stessa lingua, stessa cultura, stesso cuore.'],
      lavoro: ['Lavoro', 'Offerte di lavoro per chi parla italiano. Le aziende pubblicano gli annunci: tu ti candidi in pochi clic.'],
      mercatino: ['Mercatino', 'Compra e vendi tra italiani in Svizzera: dalla Vespa alla macchina del caffè.'],
      biglietti: ['Biglietti cercati e offerti', 'Non puoi più andare a un concerto o a una partita? Cedi i biglietti agli altri lettori, mai sopra il prezzo originale.'],
      immobiliare: ['Immobiliare e case vacanza', 'Hai una casa in Italia? Affittala, vendila o proponila come casa vacanza alla community.'],
      sport: ['Sport e CONI', 'Trova la squadra, il club o il gruppo sportivo italofono vicino a te, insieme al CONI Svizzera.'],
      benessere: ['Benessere e salute', 'Medici e specialisti italiani in Svizzera, prevenzione e consigli per vivere meglio.'],
      alimentazione: ['Alimentazione mediterranea', 'Ricette della tradizione, menù bilanciati e consigli per stare in forma alla maniera italiana.'],
      beauty: ['Beauty', 'Skincare, cosmetica e rituali di bellezza della tradizione italiana.'],
    },
    faqH: 'Domande frequenti',
    faq: [
      ['La registrazione costa qualcosa?', 'No. Registrarsi è gratuito e lo resta. La membership a pagamento è facoltativa: aggiunge solo vantaggi extra.'],
      ['Quali dati mi chiedete?', 'Bastano nome, email e una password. Il comune di origine è facoltativo: serve solo per gli avvisi di voto.'],
      ['Posso cancellarmi quando voglio?', 'Sì. Dal tuo account puoi disattivare la newsletter in ogni momento oppure eliminare l\'account in modo definitivo.'],
      ['Chi controlla annunci e profili?', 'La redazione. Ogni annuncio, profilo o club viene approvato prima di andare online. Puoi segnalare in ogni momento un contenuto sospetto.'],
    ],
    finaleH: 'Entra nella community', finaleP: 'Bastano pochi secondi: nome, email e password.',
  },
  de: {
    kicker: 'Mitgliederbereich', titolo: 'Registriere dich bei tuttoItalia.ch',
    intro: 'Mit einem kostenlosen Konto wirst du Teil der Community der Italiener in der Schweiz: Kontakte, Jobs, Marktplatz, Immobilien in Italien, Gewinnspiele und Newsletter. Alles in einem Konto.',
    statN: "57'200", statL: 'Mitglieder sind bereits dabei',
    ctaReg: 'Kostenlos registrieren', ctaAccount: 'Zu deinem Konto', ctaPiani: 'Pläne vergleichen', attivo: 'Verfügbar', presto: 'Demnächst',
    gruppi: {
      account: { titolo: 'Sofort verfügbar', sub: 'Ab dem ersten Tag nutzbar, sobald du dein Konto erstellt hast.' },
      community: { titolo: 'Dienste für die Community', sub: 'Kostenlos für registrierte Mitglieder. Jedes Inserat und jedes Profil wird von der Redaktion geprüft.' },
      stile: { titolo: 'Lifestyle', sub: 'Inhalte und Ratgeber für ein Leben auf italienische Art.' },
    },
    servizi: {
      profilo: ['Dein Profil', 'Ein Konto für ganz tuttoItalia.ch: Name, E-Mail und Einstellungen an einem Ort.'],
      salvati: ['Gespeicherte Artikel', 'Speichere Artikel, die dich interessieren. Du findest sie jederzeit in deinem Konto wieder.'],
      commenti: ['Kommentare und Meinungen', 'Sag deine Meinung unter den Artikeln, antworte anderen Lesern und nimm an Umfragen der Redaktion teil.'],
      concorsi: ['Gewinnspiele und Preise', 'Nimm kostenlos teil und gewinne Konzerttickets, Reisen und Erlebnisse. In deinem Konto siehst du alle Teilnahmen mit Ergebnis.'],
      newsletter: ['Wöchentlicher Newsletter', 'Jede Woche die wichtigsten Nachrichten und Events für Italiener in der Schweiz.'],
      votazioni: ['Wahl- und Abstimmungshinweise', 'Wir benachrichtigen dich, wenn in deiner Herkunftsgemeinde gewählt oder abgestimmt wird.'],
      incontri: ['Kontakte', 'Lerne Italienerinnen und Italiener kennen, die in der Schweiz leben. Gleiche Sprache, gleiche Kultur.'],
      lavoro: ['Jobs', 'Stellenangebote für Italienischsprachige. Unternehmen veröffentlichen Inserate: du bewirbst dich mit wenigen Klicks.'],
      mercatino: ['Marktplatz', 'Kaufen und verkaufen unter Italienern in der Schweiz: von der Vespa bis zur Kaffeemaschine.'],
      biglietti: ['Tickets gesucht und angeboten', 'Du kannst nicht an ein Konzert oder Spiel? Gib deine Tickets anderen Lesern weiter, nie über dem Originalpreis.'],
      immobiliare: ['Immobilien und Ferienhäuser', 'Du hast ein Haus in Italien? Vermiete es, verkaufe es oder biete es der Community als Ferienhaus an.'],
      sport: ['Sport und CONI', 'Finde die italienischsprachige Mannschaft, den Club oder die Sportgruppe in deiner Nähe, zusammen mit CONI Schweiz.'],
      benessere: ['Wellness und Gesundheit', 'Italienische Ärzte und Fachleute in der Schweiz, Prävention und Tipps für ein besseres Leben.'],
      alimentazione: ['Mediterrane Ernährung', 'Traditionelle Rezepte, ausgewogene Menüs und Tipps, um auf italienische Art fit zu bleiben.'],
      beauty: ['Beauty', 'Hautpflege, Kosmetik und Schönheitsrituale aus der italienischen Tradition.'],
    },
    faqH: 'Häufige Fragen',
    faq: [
      ['Kostet die Registrierung etwas?', 'Nein. Die Registrierung ist und bleibt kostenlos. Die kostenpflichtige Mitgliedschaft ist freiwillig und bietet zusätzliche Vorteile.'],
      ['Welche Daten braucht ihr?', 'Name, E-Mail und ein Passwort genügen. Die Herkunftsgemeinde ist freiwillig und dient nur den Abstimmungshinweisen.'],
      ['Kann ich mich jederzeit abmelden?', 'Ja. In deinem Konto kannst du den Newsletter jederzeit abbestellen oder das Konto endgültig löschen.'],
      ['Wer prüft Inserate und Profile?', 'Die Redaktion. Jedes Inserat, Profil oder jeder Club wird vor der Veröffentlichung freigegeben. Verdächtige Inhalte kannst du jederzeit melden.'],
    ],
    finaleH: 'Werde Teil der Community', finaleP: 'Dauert nur wenige Sekunden: Name, E-Mail und Passwort.',
  },
  fr: {
    kicker: 'Espace membres', titolo: 'Inscrivez-vous sur tuttoItalia.ch',
    intro: 'Avec un compte gratuit, vous rejoignez la communauté des Italiens en Suisse : rencontres, emploi, petites annonces, immobilier en Italie, concours et newsletter. Tout dans un seul compte.',
    statN: "57'200", statL: 'membres font déjà partie de la communauté',
    ctaReg: 'Inscription gratuite', ctaAccount: 'Accéder à votre compte', ctaPiani: 'Comparer les offres', attivo: 'Disponible', presto: 'Bientôt',
    gruppi: {
      account: { titolo: 'Disponibles tout de suite', sub: 'Vous les utilisez dès le premier jour, une fois votre compte créé.' },
      community: { titolo: 'Services pour la communauté', sub: 'Gratuits pour les membres inscrits. Chaque annonce et chaque profil est vérifié par la rédaction.' },
      stile: { titolo: 'Art de vivre', sub: 'Contenus et guides pour bien vivre à l\'italienne.' },
    },
    servizi: {
      profilo: ['Votre profil', 'Un seul compte pour tout tuttoItalia.ch : nom, e-mail et préférences au même endroit.'],
      salvati: ['Articles enregistrés', 'Enregistrez les articles qui vous intéressent et retrouvez-les quand vous voulez dans votre compte.'],
      commenti: ['Commentaires et avis', 'Donnez votre avis sous les articles, répondez aux autres lecteurs et participez aux sondages de la rédaction.'],
      concorsi: ['Concours et prix', 'Participez gratuitement et gagnez des billets de concert, des voyages et des expériences. Votre compte garde l\'historique avec les résultats.'],
      newsletter: ['Newsletter hebdomadaire', 'Chaque semaine, les actualités et événements les plus importants pour les Italiens en Suisse.'],
      votazioni: ['Alertes élections et votations', 'Nous vous prévenons quand on vote dans votre commune d\'origine : municipales, régionales et référendums.'],
      incontri: ['Rencontres', 'Rencontrez des Italiennes et des Italiens qui vivent en Suisse. Même langue, même culture.'],
      lavoro: ['Emploi', 'Offres d\'emploi pour les italophones. Les entreprises publient leurs annonces : vous postulez en quelques clics.'],
      mercatino: ['Petites annonces', 'Achetez et vendez entre Italiens en Suisse : de la Vespa à la machine à café.'],
      biglietti: ['Billets cherchés et proposés', 'Vous ne pouvez plus aller à un concert ou à un match ? Cédez vos billets aux autres lecteurs, jamais au-dessus du prix d’origine.'],
      immobiliare: ['Immobilier et locations de vacances', 'Vous avez une maison en Italie ? Louez-la, vendez-la ou proposez-la comme location de vacances à la communauté.'],
      sport: ['Sport et CONI', 'Trouvez l\'équipe, le club ou le groupe sportif italophone près de chez vous, avec le CONI Suisse.'],
      benessere: ['Bien-être et santé', 'Médecins et spécialistes italiens en Suisse, prévention et conseils pour mieux vivre.'],
      alimentazione: ['Alimentation méditerranéenne', 'Recettes de tradition, menus équilibrés et conseils pour rester en forme à l\'italienne.'],
      beauty: ['Beauté', 'Soins de la peau, cosmétiques et rituels de beauté de la tradition italienne.'],
    },
    faqH: 'Questions fréquentes',
    faq: [
      ['L\'inscription est-elle payante ?', 'Non. L\'inscription est gratuite et le reste. L\'adhésion payante est facultative : elle ajoute seulement des avantages.'],
      ['Quelles données demandez-vous ?', 'Un nom, une adresse e-mail et un mot de passe suffisent. La commune d\'origine est facultative : elle sert uniquement aux alertes de vote.'],
      ['Puis-je me désinscrire à tout moment ?', 'Oui. Depuis votre compte, vous pouvez désactiver la newsletter ou supprimer définitivement votre compte.'],
      ['Qui vérifie les annonces et les profils ?', 'La rédaction. Chaque annonce, profil ou club est approuvé avant sa mise en ligne. Vous pouvez signaler à tout moment un contenu suspect.'],
    ],
    finaleH: 'Rejoignez la communauté', finaleP: 'Quelques secondes suffisent : nom, e-mail et mot de passe.',
  },
  en: {
    kicker: 'Members area', titolo: 'Join tuttoItalia.ch',
    intro: 'A free account makes you part of the community of Italians in Switzerland: dating, jobs, marketplace, property in Italy, contests and newsletter. All in one account.',
    statN: "57'200", statL: 'members are already part of the community',
    ctaReg: 'Register for free', ctaAccount: 'Go to your account', ctaPiani: 'Compare plans', attivo: 'Available', presto: 'Coming soon',
    gruppi: {
      account: { titolo: 'Available right away', sub: 'Use them from day one, as soon as you create your account.' },
      community: { titolo: 'Community services', sub: 'Free for registered members. Every listing and profile is checked by the editorial team.' },
      stile: { titolo: 'Lifestyle', sub: 'Content and guides for living well the Italian way.' },
    },
    servizi: {
      profilo: ['Your profile', 'One account for all of tuttoItalia.ch: name, email and preferences in one place.'],
      salvati: ['Saved articles', 'Save the articles you care about and find them any time in your account.'],
      commenti: ['Comments and opinions', 'Have your say under articles, reply to other readers and take part in newsroom polls.'],
      concorsi: ['Contests and prizes', 'Enter for free and win concert tickets, trips and experiences. Your account keeps a history with the results.'],
      newsletter: ['Weekly newsletter', 'Every week, the most important news and events for Italians in Switzerland.'],
      votazioni: ['Election and referendum alerts', 'We let you know when there is a vote in your home town in Italy: local, regional and referendums.'],
      incontri: ['Dating', 'Meet Italian women and men living in Switzerland. Same language, same culture.'],
      lavoro: ['Jobs', 'Job offers for Italian speakers. Companies post their listings: you apply in a few clicks.'],
      mercatino: ['Marketplace', 'Buy and sell among Italians in Switzerland: from a Vespa to a coffee machine.'],
      biglietti: ['Tickets wanted and offered', 'Can’t make it to a concert or a match? Pass your tickets on to other readers, never above the original price.'],
      immobiliare: ['Property and holiday homes', 'Own a home in Italy? Rent it, sell it or offer it to the community as a holiday home.'],
      sport: ['Sport and CONI', 'Find an Italian-speaking team, club or sports group near you, together with CONI Switzerland.'],
      benessere: ['Wellbeing and health', 'Italian doctors and specialists in Switzerland, prevention and tips for living better.'],
      alimentazione: ['Mediterranean diet', 'Traditional recipes, balanced menus and tips to stay fit the Italian way.'],
      beauty: ['Beauty', 'Skincare, cosmetics and beauty rituals from the Italian tradition.'],
    },
    faqH: 'Frequently asked questions',
    faq: [
      ['Does registration cost anything?', 'No. Registration is free and will stay free. The paid membership is optional and only adds extra benefits.'],
      ['What data do you ask for?', 'Just your name, email and a password. Your home town is optional and is only used for voting alerts.'],
      ['Can I leave whenever I want?', 'Yes. From your account you can turn off the newsletter at any time or delete your account permanently.'],
      ['Who checks listings and profiles?', 'The editorial team. Every listing, profile or club is approved before it goes live. You can report suspicious content at any time.'],
    ],
    finaleH: 'Join the community', finaleP: 'It takes a few seconds: name, email and password.',
  },
}


function Icona({ d }: { d: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  )
}


export default function Membri({ lang }: { lang: Lang }) {
  const t = T[lang] || T.it
  const home = HOME_HREF[lang]
  const [membro, setMembro] = useState<Membro>(null)

  useEffect(() => {
    const agg = () => setMembro(leggiMembro())
    agg()
    window.addEventListener('membro', agg)
    window.addEventListener('storage', agg)
    return () => { window.removeEventListener('membro', agg); window.removeEventListener('storage', agg) }
  }, [])

  // la modale di registrazione vive in AccountMenu (header)
  const registrati = () => window.dispatchEvent(new CustomEvent('apri-accesso', { detail: 'registra' }))

  const btnPieno = 'inline-flex items-center justify-center rounded-full bg-primary text-white font-cooper font-semibold text-[15px] px-6 py-3 hover:bg-primary/90 transition-colors'

  const Cta = ({ testo, classe }: { testo?: string; classe?: string }) => membro
    ? <a href={`${home}account`} className={classe || btnPieno}>{t.ctaAccount}</a>
    : <button type="button" onClick={registrati} className={classe || btnPieno}>{testo || t.ctaReg}</button>

  return (
    <div className="container-tt py-10 max-w-5xl">
      {/* hero */}
      <section className="rounded-2xl bg-night text-white px-6 py-10 sm:px-10 sm:py-14 flex flex-wrap items-center gap-10">
        <div className="flex-[1_1_380px]">
        <div className="font-cooper font-bold text-[12px] uppercase tracking-[.14em] text-white/60 mb-3">{t.kicker}</div>
        <h1 className="font-cooper font-bold text-[30px] sm:text-[40px] leading-[1.1] max-w-2xl">{t.titolo}</h1>
        <p className="font-sans text-[16px] sm:text-[17px] leading-7 text-white/80 mt-4 max-w-2xl">{t.intro}</p>
        <div className="flex flex-wrap items-center gap-3 mt-7">
          <Cta />
          <a href="#piani" className="inline-flex items-center justify-center rounded-full border border-white/30 text-white font-cooper font-semibold text-[15px] px-6 py-3 hover:bg-white/10 transition-colors">{t.ctaPiani}</a>
        </div>
        <div className="mt-8 flex items-baseline gap-3">
          <span className="font-cooper font-bold text-[28px] text-white">{t.statN}</span>
          <span className="font-sans text-[14px] text-white/60">{t.statL}</span>
        </div>
        </div>
        {/* la tessera in apertura, come il telefono con l'app nella pagina abbonati di QN (05.11.2026) */}
        <a href="#piani" aria-label={t.ctaPiani} className="flex-[0_1_380px] w-full flex justify-center"><Tessera lang={lang} inclinata /></a>
      </section>

      {/* piani, tessera e regalo (components/membership) */}
      <Piani lang={lang} />

      {/* la tua edizione regionale */}
      <Edizioni lang={lang} />

      {/* servizi per gruppo */}
      {GRUPPI.map(g => (
        <section key={g.k} className="mt-12">
          <div className="bordered-title !mb-2"><h2 className="bt-heading">{t.gruppi[g.k].titolo}</h2></div>
          <p className="font-sans text-[15px] leading-6 text-meta mb-5">{t.gruppi[g.k].sub}</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {g.servizi.map(s => {
              const [titolo, testo] = t.servizi[s.k]
              return (
                <a key={s.k} href={`${home}${LINK[s.k] || ''}`} className="rounded-xl border border-line bg-card p-5 flex flex-col hover:border-primary transition-colors">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <span className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center flex-none"><Icona d={s.icona} /></span>
                    {/* i servizi ancora in prova portano la stessa etichetta BETA del menu Novità (Cirano, 16.11.2026) */}
                    {!s.presto && ID_BETA.has(LINK[s.k]) ? <BollinoBeta /> : (
                      <span className={`font-cooper font-semibold text-[11px] uppercase tracking-[.08em] rounded-full px-2.5 py-1 ${s.presto ? 'bg-line/60 text-meta' : 'bg-brand-green/10 text-brand-green'}`}>
                        {s.presto ? t.presto : t.attivo}
                      </span>
                    )}
                  </div>
                  <h3 className="card-title">{titolo}</h3>
                  <p className="font-sans text-[14px] leading-[22px] text-corpo mt-1.5">{testo}</p>
                </a>
              )
            })}
          </div>
        </section>
      ))}

      {/* faq */}
      <section className="mt-14">
        <div className="bordered-title"><h2 className="bt-heading">{t.faqH}</h2></div>
        <div className="divide-y divide-line border-y border-line">
          {[...TM[lang].faq, ...t.faq].map(([q, a]) => (
            <details key={q} className="group py-4">
              <summary className="cursor-pointer list-none flex items-center justify-between gap-4 font-cooper font-semibold text-ink text-[16px]">
                {q}
                <span className="text-primary text-[20px] leading-none transition-transform group-open:rotate-45" aria-hidden>+</span>
              </summary>
              <p className="font-sans text-[15px] leading-6 text-corpo mt-2 max-w-3xl">{a}</p>
            </details>
          ))}
        </div>
        {/* assistenza con un indirizzo vero */}
        <div className="mt-6 rounded-2xl border border-line bg-card p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-cooper font-bold text-ink text-[17px]">{TM[lang].aiuto.titolo}</div>
            <p className="font-sans text-[14px] text-corpo mt-0.5">{TM[lang].aiuto.testo}</p>
          </div>
          <a href="mailto:info@tuttoitalia.ch" className="font-sans font-semibold text-[15px] ev-link">info@tuttoitalia.ch</a>
        </div>
      </section>

      {/* chiusura */}
      <section className="mt-14 rounded-2xl border border-line bg-card p-8 text-center">
        <h2 className="font-cooper font-bold text-ink text-[24px]">{t.finaleH}</h2>
        <p className="font-sans text-[15px] leading-6 text-meta mt-2">{t.finaleP}</p>
        <div className="mt-5"><Cta /></div>
      </section>
    </div>
  )
}
