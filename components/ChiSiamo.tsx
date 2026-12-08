import Link from '@/components/Link'
import type { Lang } from '@/lib/i18n'
import { HOME_HREF, PUBBLICITA_HREF } from '@/lib/i18n'
import { autoreSlug, autoreBySlug } from '@/lib/content'
import { fotografi, fotografoPath, bioFotografo, luogoFotografo } from '@/lib/fotografi'
import { imgProps } from '@/lib/img'
import { linkFotografo } from '@/components/fotografi/PaginaFotografo'
import BoxDiventaMP from '@/components/media-partner/BoxDiventaMP'

// Numeri e nomi non cambiano tra le lingue.
const STATS_N = ["114'000", "2,1 mio", "57'200", "82'000", '78%']
const TEAM = ['Cirano Tondi', 'Silvia Locati', 'Eleonora Ciullo', 'Giuseppe Elmo', 'Victor', 'Michela Dal Toso', 'Norberto Cioffi', 'Gloria Bressan', 'Fabio Montini', 'Tatiana Gaudimonte', 'Antonio De Luca', 'Federica Lupinu', 'Rosa De Vita', 'Giulia Greco']

const FOTOGRAFI_H: Record<Lang, string> = { it: 'I nostri fotografi', de: 'Unsere Fotografen', fr: 'Nos photographes', en: 'Our photographers' }
const FOTOGRAFI_TUTTE: Record<Lang, string> = { it: 'Tutte le sue foto', de: 'Alle Fotos', fr: 'Toutes ses photos', en: 'All photos' }

type Testi = {
  titolo: string; claim: string; intro1: string; intro2: string; vision: string
  statsL: string[]; cosaH: string; cosaP: string
  pilastriH: string; pilastriP: string; provaL: string
  pilastri: { et: string; t: string; c: string; punti: [string, string][]; prova: string }[]
  canaliH: string; canali: { titolo: string; voci: string[] }[]
  teamH: string; telefono: string; scrivici: string; pubblicita: string
  anniH: string; anniP: string; anniCta: string
}

const T: Record<Lang, Testi> = {
  it: {
    titolo: 'Chi siamo',
    claim: 'Non siamo il portale più grande della Svizzera. Siamo l’unico che la comunità italofona legge da ventitré anni, e l’unico che sa dove trovarla.',
    intro1: 'tuttoItalia.ch è il portale di riferimento per gli italiani in Svizzera: attualità, eventi, cultura, gastronomia, sport e servizi, in italiano, tedesco, francese e inglese. In Svizzera vivono oltre 650\'000 persone con passaporto italiano: è la comunità che conosciamo e raccontiamo dal 2003.',
    intro2: 'Siamo una media company italiana con sede a Zurigo, nata nel 2003 come primo giornale online in lingua italiana. Oltre alle normali rubriche del giornale, comunichiamo per conto delle aziende promuovendo prodotti e servizi agli italiani in Svizzera e agli appassionati d’Italia.',
    vision: '«Promuovere gli artigiani italiani all’estero attraverso il giornale Tuttoitalia.»',
    pilastriH: 'Tre cose che nessun altro ha',
    pilastriP: 'Tutto il resto del nostro lavoro poggia su questi tre punti. Sono anche le tre ragioni per cui un’azienda sceglie noi invece di una campagna generalista.',
    provaL: 'La prova',
    pilastri: [
      { et: 'Il monopolio', t: 'L’unico calendario completo degli eventi italiani in Svizzera',
        c: 'Concerti, teatro, festival, sagre, cinema, incontri. Li raccogliamo tutti, uno per uno, in quattro lingue. Nessun quotidiano svizzero lo fa, nessun portale generalista di biglietti lo filtra per chi cerca l’Italia.',
        punti: [['Quattro delle sei pagine più lette', 'del sito sono pagine di eventi'], ['Media Partner ufficiale', 'dei grandi tour italiani che passano dalla Svizzera'], ['Presenti sul posto', 'con stand, volantini e proiezioni durante i concerti']],
        prova: 'Chi organizza un evento italiano in Svizzera non può permettersi di non essere qui.' },
      { et: 'Il metodo', t: 'Una newsletter che viene aperta dal 60 per cento di chi la riceve',
        c: 'Non mandiamo mai un invio uguale a tutti. Ogni spedizione parte verso un segmento scelto, con l’oggetto scritto per quel segmento. È una scelta di metodo, ed è la ragione per cui facciamo quasi tre volte la media del mercato.',
        punti: [['Segmenti da 3\'000 a 5\'000 contatti', 'mai un invio indiscriminato'], ['Da 1\'800 a 3\'000 letture reali', 'garantite per ogni invio'], ['60% di aperture', 'contro il 21-23% della media di settore']],
        prova: 'Il cliente non compra una lista di indirizzi. Compra un pubblico scelto e un messaggio scritto per lui.' },
      { et: 'La credibilità', t: 'Ventitré anni nella stessa comunità, con lettori che restano',
        c: 'Siamo nati a Zurigo nel 2003 come primo giornale online in lingua italiana in Svizzera. Da allora abbiamo accompagnato la comunicazione di oltre novanta aziende, dall’automotive al cinema, dalle assicurazioni alla ristorazione.',
        punti: [['Dal 2003', 'primo giornale online in italiano in Svizzera'], ['Oltre 90 aziende', 'seguite in sei settori diversi'], ['78-81% di coinvolgimento', 'contro il 16-22% dei media online']],
        prova: 'Siamo piccoli e non fingiamo il contrario. Chi arriva però resta, e per chi investe conta più del volume.' },
    ],
    statsL: ['visitatori unici al mese', 'pagine viste al mese', 'membri attivi', 'iscritti alla newsletter', 'di coinvolgimento, 3x la media online'],
    cosaH: 'Cosa raccontiamo',
    cosaP: 'Diamo spazio alla musica e alla gastronomia e mettiamo in luce i territori italiani con mete da scoprire stagione dopo stagione. Ogni anno tuttoItalia è Media Partner dei grandi eventi e concerti italiani che si tengono in Svizzera, con una presenza diretta sul posto e uno stand dedicato.',
    canaliH: 'Come promuoviamo i nostri partner',
    canali: [
      { titolo: 'Sul web', voci: ['Banner sul portale', 'Articoli redazionali con intervista del giornalista', 'Newsletter', 'Concorsi online', 'Post e storie sui social'] },
      { titolo: 'Agli eventi', voci: ['Distribuzione volantini', 'Roll-up brandizzati', 'Proiezione di slide durante i concerti'] },
      { titolo: 'Networking', voci: ['Promozione dell’evento a clienti e partner italiani', 'Coinvolgimento di partner culturali e istituzionali'] },
    ],
    teamH: 'La redazione', telefono: 'Telefono', scrivici: 'Scrivici →', pubblicita: 'Fai pubblicità con noi →',
    anniH: 'Ventitré anni di TuttoItalia', anniP: 'Dal 2003 a oggi: la rete, i traguardi, gli eventi e la community, in una pagina.', anniCta: 'Scopri la nostra storia →',
  },
  de: {
    titolo: 'Über uns',
    claim: 'Wir sind nicht das grösste Portal der Schweiz. Wir sind das einzige, das die italienischsprachige Gemeinschaft seit dreiundzwanzig Jahren liest, und das einzige, das weiss, wo sie zu finden ist.',
    intro1: 'tuttoItalia.ch ist das Referenzportal für die Italiener in der Schweiz: Aktuelles, Veranstaltungen, Kultur, Gastronomie, Sport und Dienstleistungen, auf Italienisch, Deutsch, Französisch und Englisch. In der Schweiz leben über 650\'000 Menschen mit italienischem Pass: Diese Gemeinschaft kennen und begleiten wir seit 2003.',
    intro2: 'Wir sind ein italienisches Medienunternehmen mit Sitz in Zürich, gegründet 2003 als erste Online-Zeitung in italienischer Sprache. Neben den redaktionellen Rubriken kommunizieren wir im Auftrag von Unternehmen und bewerben Produkte und Dienstleistungen bei den Italienern in der Schweiz und bei Italien-Begeisterten.',
    vision: '«Italienische Handwerkskunst im Ausland fördern – über die Zeitung Tuttoitalia.»',
    pilastriH: 'Drei Dinge, die sonst niemand hat',
    pilastriP: 'Unsere gesamte Arbeit ruht auf diesen drei Punkten. Es sind auch die drei Gründe, warum ein Unternehmen uns einer allgemeinen Kampagne vorzieht.',
    provaL: 'Der Beweis',
    pilastri: [
      { et: 'Das Monopol', t: 'Der einzige vollständige Kalender italienischer Veranstaltungen in der Schweiz',
        c: 'Konzerte, Theater, Festivals, Feste, Kino, Begegnungen. Wir sammeln sie alle, einzeln, in vier Sprachen. Keine Schweizer Tageszeitung tut das, kein allgemeines Ticketportal filtert sie für jene, die Italien suchen.',
        punti: [['Vier der sechs meistgelesenen Seiten', 'sind Veranstaltungsseiten'], ['Offizieller Medienpartner', 'der grossen italienischen Tourneen in der Schweiz'], ['Vor Ort präsent', 'mit Stand, Flyern und Projektionen während der Konzerte']],
        prova: 'Wer eine italienische Veranstaltung in der Schweiz organisiert, kann es sich nicht leisten, hier zu fehlen.' },
      { et: 'Die Methode', t: 'Ein Newsletter, den 60 Prozent der Empfänger öffnen',
        c: 'Wir verschicken nie denselben Versand an alle. Jede Sendung geht an ein ausgewähltes Segment, mit einem Betreff, der für dieses Segment geschrieben ist. Das ist eine Entscheidung der Methode, und der Grund für fast das Dreifache des Marktdurchschnitts.',
        punti: [['Segmente von 3\'000 bis 5\'000 Kontakten', 'nie ein pauschaler Versand'], ['1\'800 bis 3\'000 echte Lesungen', 'pro Versand garantiert'], ['60% Öffnungsrate', 'gegenüber 21-23% im Branchendurchschnitt']],
        prova: 'Der Kunde kauft keine Adressliste. Er kauft ein ausgewähltes Publikum und eine Botschaft, die dafür geschrieben ist.' },
      { et: 'Die Glaubwürdigkeit', t: 'Dreiundzwanzig Jahre in derselben Gemeinschaft, mit Lesern, die bleiben',
        c: 'Wir sind 2003 in Zürich als erste italienischsprachige Online-Zeitung der Schweiz entstanden. Seitdem haben wir die Kommunikation von über neunzig Unternehmen begleitet, von der Automobilbranche bis zum Kino, von Versicherungen bis zur Gastronomie.',
        punti: [['Seit 2003', 'erste italienische Online-Zeitung in der Schweiz'], ['Über 90 Unternehmen', 'in sechs verschiedenen Branchen betreut'], ['78-81% Engagement', 'gegenüber 16-22% bei Online-Medien']],
        prova: 'Wir sind klein und tun nicht so, als wären wir es nicht. Wer aber kommt, bleibt, und das zählt für Werbetreibende mehr als Volumen.' },
    ],
    statsL: ['eindeutige Besucher pro Monat', 'Seitenaufrufe pro Monat', 'aktive Mitglieder', 'Newsletter-Abonnenten', 'Engagement, 3x über dem Online-Durchschnitt'],
    cosaH: 'Worüber wir berichten',
    cosaP: 'Wir geben Musik und Gastronomie Raum und stellen die italienischen Regionen mit saisonalen Reisezielen vor. Jedes Jahr ist tuttoItalia Medienpartner der grossen italienischen Events und Konzerte in der Schweiz, mit eigener Präsenz vor Ort und einem eigenen Stand.',
    canaliH: 'Wie wir unsere Partner bewerben',
    canali: [
      { titolo: 'Im Web', voci: ['Banner auf dem Portal', 'Redaktionelle Artikel mit Interview des Journalisten', 'Newsletter', 'Online-Gewinnspiele', 'Posts und Storys in den sozialen Medien'] },
      { titolo: 'An Events', voci: ['Flyer-Verteilung', 'Gebrandete Roll-ups', 'Slide-Projektion während der Konzerte'] },
      { titolo: 'Networking', voci: ['Bewerbung des Events bei italienischen Kunden und Partnern', 'Einbindung kultureller und institutioneller Partner'] },
    ],
    teamH: 'Die Redaktion', telefono: 'Telefon', scrivici: 'Schreib uns →', pubblicita: 'Wirb mit uns →',
    anniH: 'Dreiundzwanzig Jahre TuttoItalia', anniP: 'Von 2003 bis heute: das Netzwerk, die Meilensteine, die Events und die Community, auf einer Seite.', anniCta: 'Unsere Geschichte entdecken →',
  },
  fr: {
    titolo: 'À propos',
    claim: 'Nous ne sommes pas le plus grand portail de Suisse. Nous sommes le seul que la communauté italophone lit depuis vingt-trois ans, et le seul qui sait où la trouver.',
    intro1: 'tuttoItalia.ch est le portail de référence pour les Italiens en Suisse : actualité, événements, culture, gastronomie, sport et services, en italien, allemand, français et anglais. Plus de 650\'000 personnes titulaires d’un passeport italien vivent en Suisse : c’est la communauté que nous connaissons et racontons depuis 2003.',
    intro2: 'Nous sommes une media company italienne basée à Zurich, née en 2003 comme le premier journal en ligne en langue italienne. Au-delà des rubriques du journal, nous communiquons pour le compte des entreprises en promouvant produits et services auprès des Italiens en Suisse et des passionnés d’Italie.',
    vision: '« Promouvoir les artisans italiens à l’étranger à travers le journal Tuttoitalia. »',
    pilastriH: 'Trois choses que personne d’autre n’a',
    pilastriP: 'Tout notre travail repose sur ces trois points. Ce sont aussi les trois raisons pour lesquelles une entreprise nous choisit plutôt qu’une campagne généraliste.',
    provaL: 'La preuve',
    pilastri: [
      { et: 'Le monopole', t: 'Le seul calendrier complet des événements italiens en Suisse',
        c: 'Concerts, théâtre, festivals, fêtes, cinéma, rencontres. Nous les rassemblons tous, un par un, en quatre langues. Aucun quotidien suisse ne le fait, aucune billetterie généraliste ne les filtre pour celui qui cherche l’Italie.',
        punti: [['Quatre des six pages les plus lues', 'du site sont des pages d’événements'], ['Partenaire média officiel', 'des grandes tournées italiennes en Suisse'], ['Présents sur place', 'avec stand, flyers et projections pendant les concerts']],
        prova: 'Qui organise un événement italien en Suisse ne peut pas se permettre d’être absent d’ici.' },
      { et: 'La méthode', t: 'Une newsletter ouverte par 60 pour cent de ceux qui la reçoivent',
        c: 'Nous n’envoyons jamais le même message à tout le monde. Chaque envoi part vers un segment choisi, avec un objet écrit pour ce segment. C’est un choix de méthode, et la raison pour laquelle nous faisons près de trois fois la moyenne du marché.',
        punti: [['Segments de 3\'000 à 5\'000 contacts', 'jamais un envoi indifférencié'], ['De 1\'800 à 3\'000 lectures réelles', 'garanties par envoi'], ['60% d’ouvertures', 'contre 21-23% de moyenne du secteur']],
        prova: 'Le client n’achète pas une liste d’adresses. Il achète un public choisi et un message écrit pour lui.' },
      { et: 'La crédibilité', t: 'Vingt-trois ans dans la même communauté, avec des lecteurs qui restent',
        c: 'Nous sommes nés à Zurich en 2003, premier journal en ligne en langue italienne en Suisse. Depuis, nous avons accompagné la communication de plus de nonante entreprises, de l’automobile au cinéma, des assurances à la restauration.',
        punti: [['Depuis 2003', 'premier journal italien en ligne en Suisse'], ['Plus de 90 entreprises', 'suivies dans six secteurs différents'], ['78-81% d’engagement', 'contre 16-22% pour les médias en ligne']],
        prova: 'Nous sommes petits et nous ne prétendons pas le contraire. Mais ceux qui arrivent restent, et pour un annonceur cela compte plus que le volume.' },
    ],
    statsL: ['visiteurs uniques par mois', 'pages vues par mois', 'membres actifs', 'abonnés à la newsletter', 'd’engagement, 3x la moyenne en ligne'],
    cosaH: 'Ce que nous racontons',
    cosaP: 'Nous faisons la part belle à la musique et à la gastronomie et mettons en lumière les territoires italiens avec des destinations à découvrir au fil des saisons. Chaque année, tuttoItalia est Media Partner des grands événements et concerts italiens organisés en Suisse, avec une présence sur place et un stand dédié.',
    canaliH: 'Comment nous promouvons nos partenaires',
    canali: [
      { titolo: 'Sur le web', voci: ['Bannières sur le portail', 'Articles rédactionnels avec interview du journaliste', 'Newsletters', 'Concours en ligne', 'Posts et stories sur les réseaux sociaux'] },
      { titolo: 'Aux événements', voci: ['Distribution de flyers', 'Roll-up personnalisés', 'Projection de slides pendant les concerts'] },
      { titolo: 'Networking', voci: ['Promotion de l’événement auprès des clients et partenaires italiens', 'Implication de partenaires culturels et institutionnels'] },
    ],
    teamH: 'La rédaction', telefono: 'Téléphone', scrivici: 'Écrivez-nous →', pubblicita: 'Faites de la publicité avec nous →',
    anniH: 'Vingt-trois ans de TuttoItalia', anniP: 'De 2003 à aujourd’hui : le réseau, les étapes, les événements et la communauté, en une page.', anniCta: 'Découvrir notre histoire →',
  },
  en: {
    titolo: 'About us',
    claim: 'We are not the largest portal in Switzerland. We are the only one the Italian-speaking community has read for twenty-three years, and the only one that knows where to find it.',
    intro1: 'tuttoItalia.ch is the reference portal for Italians in Switzerland: news, events, culture, food, sport and services, in Italian, German, French and English. More than 650\'000 people with an Italian passport live in Switzerland: this is the community we have known and written about since 2003.',
    intro2: 'We are an Italian media company based in Zurich, founded in 2003 as the first online newspaper in the Italian language. Beyond the usual sections, we communicate on behalf of companies, promoting products and services to Italians in Switzerland and Italy enthusiasts.',
    vision: '“Promoting Italian craftsmanship abroad through the Tuttoitalia newspaper.”',
    pilastriH: 'Three things nobody else has',
    pilastriP: 'Everything we do rests on these three points. They are also the three reasons a company picks us over a general campaign.',
    provaL: 'The proof',
    pilastri: [
      { et: 'The monopoly', t: 'The only complete calendar of Italian events in Switzerland',
        c: 'Concerts, theatre, festivals, local fairs, cinema, meetings. We collect them all, one by one, in four languages. No Swiss daily does this, and no general ticketing site filters them for someone looking for Italy.',
        punti: [['Four of the six most read pages', 'on the site are event pages'], ['Official Media Partner', 'of the major Italian tours coming to Switzerland'], ['Present on site', 'with a stand, flyers and slides during the concerts']],
        prova: 'Anyone staging an Italian event in Switzerland cannot afford to be missing from here.' },
      { et: 'The method', t: 'A newsletter opened by 60 per cent of those who receive it',
        c: 'We never send the same mailing to everyone. Each one goes to a chosen segment, with a subject line written for that segment. It is a choice of method, and the reason we run at almost three times the market average.',
        punti: [['Segments of 3\'000 to 5\'000 contacts', 'never a blanket send'], ['1\'800 to 3\'000 real reads', 'guaranteed per mailing'], ['60% open rate', 'against the 21-23% industry average']],
        prova: 'The client does not buy a list of addresses. They buy a chosen audience and a message written for it.' },
      { et: 'The credibility', t: 'Twenty-three years in the same community, with readers who stay',
        c: 'We started in Zurich in 2003 as the first Italian-language online newspaper in Switzerland. Since then we have handled communication for more than ninety companies, from automotive to cinema, from insurance to restaurants.',
        punti: [['Since 2003', 'the first Italian online newspaper in Switzerland'], ['More than 90 companies', 'served across six different sectors'], ['78-81% engagement', 'against 16-22% for online media']],
        prova: 'We are small and we do not pretend otherwise. But those who arrive stay, and for an advertiser that counts more than volume.' },
    ],
    statsL: ['unique visitors per month', 'page views per month', 'active members', 'newsletter subscribers', 'engagement, 3x the online average'],
    cosaH: 'What we cover',
    cosaP: 'We give space to music and food and shine a light on Italy’s regions with seasonal destinations to discover. Every year tuttoItalia is Media Partner of the major Italian events and concerts held in Switzerland, with a presence on site and a dedicated stand.',
    canaliH: 'How we promote our partners',
    canali: [
      { titolo: 'On the web', voci: ['Banners on the portal', 'Editorial articles with a journalist interview', 'Newsletters', 'Online contests', 'Posts and stories on social media'] },
      { titolo: 'At events', voci: ['Flyer distribution', 'Branded roll-ups', 'Slide projection during concerts'] },
      { titolo: 'Networking', voci: ['Promoting the event to Italian clients and partners', 'Involving cultural and institutional partners'] },
    ],
    teamH: 'The editorial team', telefono: 'Phone', scrivici: 'Write to us →', pubblicita: 'Advertise with us →',
    anniH: 'Twenty-three years of TuttoItalia', anniP: 'From 2003 to today: the network, the milestones, the events and the community, on one page.', anniCta: 'Discover our story →',
  },
}

export const CHI_SIAMO_TITOLO = { it: T.it.titolo, de: T.de.titolo, fr: T.fr.titolo, en: T.en.titolo }

export default function ChiSiamo({ lang }: { lang: Lang }) {
  const t = T[lang] || T.it
  const home = HOME_HREF[lang]
  return (
    <div className="container-tt py-10 max-w-4xl">
      <div className="bordered-title"><h1 className="bt-heading text-[26px]">{t.titolo}</h1></div>

      <p className="font-cooper font-semibold text-ink text-[19px] sm:text-[22px] leading-snug mt-5 mb-7 max-w-3xl">{t.claim}</p>

      <div className="article-body max-w-3xl">
        <p><strong>tuttoItalia.ch</strong> {t.intro1.replace('tuttoItalia.ch ', '')}</p>
        <p>{t.intro2}</p>
        <p className="!text-ink !text-[18px] !leading-7 font-cooper font-semibold border-l-[3px] border-primary pl-4 my-6">{t.vision}</p>
      </div>

      <a href="/23-anni/" className="mt-8 group flex items-center gap-5 rounded-2xl border border-line bg-card p-6 sm:p-7 hover:border-primary transition-colors">
        <div className="font-cooper font-bold text-primary leading-none text-[46px] sm:text-[58px] flex-none">23</div>
        <div>
          <div className="font-cooper font-bold text-ink text-[18px] sm:text-[20px]">{t.anniH}</div>
          <p className="font-sans text-[14px] sm:text-[15px] leading-6 text-corpo mt-1">{t.anniP}</p>
          <span className="inline-block mt-2 font-cooper font-semibold text-primary text-[14px] group-hover:underline">{t.anniCta}</span>
        </div>
      </a>

      <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {STATS_N.map((n, i) => (
          <div key={i} className="rounded-xl border border-line bg-card p-4 text-center">
            <div className="font-cooper font-bold text-primary text-[22px] sm:text-[24px] leading-none">{n}</div>
            <div className="meta-text mt-1.5 normal-case tracking-normal">{t.statsL[i]}</div>
          </div>
        ))}
      </div>

      <section className="mt-12">
        <h2 className="font-cooper font-bold text-ink text-[24px] sm:text-[28px] leading-tight">{t.pilastriH}</h2>
        <p className="font-sans text-[15px] leading-6 text-corpo mt-2 max-w-2xl">{t.pilastriP}</p>
        <div className="mt-6 grid gap-4">
          {t.pilastri.map((p, i) => (
            <article key={p.et} className="rounded-2xl border border-line bg-card p-6 sm:p-7 flex flex-col sm:flex-row gap-4 sm:gap-7">
              <div className="font-cooper font-bold text-primary leading-none text-[40px] sm:text-[56px] flex-none sm:w-[84px] tabular-nums">{String(i + 1).padStart(2, '0')}</div>
              <div className="min-w-0">
                <div className="meta-text text-primary">{p.et}</div>
                <h3 className="font-cooper font-bold text-ink text-[19px] sm:text-[22px] leading-snug mt-1.5">{p.t}</h3>
                <p className="font-sans text-[15px] leading-6 text-corpo mt-2.5">{p.c}</p>
                <ul className="mt-4 pt-4 border-t border-line space-y-2.5">
                  {p.punti.map(([forte, resto]) => (
                    <li key={forte} className="font-sans text-[15px] leading-6 text-corpo flex gap-3">
                      <span aria-hidden="true" className="mt-[9px] h-[7px] w-[7px] flex-none bg-primary" />
                      <span><strong className="font-cooper font-semibold text-ink">{forte}</strong> {resto}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 rounded-xl border border-line bg-line/20 px-4 py-3 font-sans text-[14px] leading-6 text-corpo">
                  <strong className="meta-text text-ink block mb-0.5">{t.provaL}</strong>{p.prova}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <div className="article-body max-w-3xl mt-12">
        <h2>{t.cosaH}</h2>
        <p>{t.cosaP}</p>
      </div>

      {/* Area riservata ai promoter (Cirano, 22.10.2026): ci si arriva anche da Chi siamo */}
      <BoxDiventaMP lang={lang} className="mt-8" />

      <div className="mt-8">
        <h2 className="font-cooper font-bold text-ink text-[22px] mb-4">{t.canaliH}</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {t.canali.map(c => (
            <div key={c.titolo} className="rounded-xl border border-line bg-card p-5">
              <div className="font-cooper font-semibold text-primary text-[15px] mb-2">{c.titolo}</div>
              <ul className="space-y-1.5">
                {c.voci.map(v => <li key={v} className="font-sans text-[14px] leading-5 text-corpo flex gap-2"><span className="text-primary flex-none">›</span>{v}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-10">
        <h2 className="font-cooper font-bold text-ink text-[22px] mb-4">{t.teamH}</h2>
        <div className="flex flex-wrap gap-2">
          {TEAM.map(nome => {
            // Nome cliccabile solo se il giornalista ha una pagina /team/<slug>
            // (es. "Victor" non ce l'ha: resta una pillola non cliccabile).
            const slug = autoreSlug(nome)
            const haPagina = !!slug && !!autoreBySlug(slug)
            const badge = nome === 'Cirano Tondi' && <span className="ml-1.5 text-[11px] font-cooper font-semibold text-primary uppercase tracking-wide">CEO</span>
            const base = 'inline-flex items-center rounded-full border border-line bg-card px-3.5 py-1.5 font-sans text-[14px] text-ink'
            return haPagina ? (
              <Link key={nome} href={`/team/${slug}`} className={`${base} hover:border-primary hover:text-primary transition-colors`}>
                {nome}{badge}
              </Link>
            ) : (
              <span key={nome} className={base}>{nome}{badge}</span>
            )
          })}
        </div>
      </div>

      {/* I nostri fotografi (gestionale: Articoli > Fotografi): foto, bio breve, link e pagina con tutte le foto */}
      {fotografi().some(f => !f.esterno) && (
        <div className="mt-10">
          <h2 className="font-cooper font-bold text-ink text-[22px] mb-4">{FOTOGRAFI_H[lang]}</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {fotografi().filter(f => !f.esterno).map(f => {
              const bio = bioFotografo(f, lang)
              return (
                <div key={f.slug} className="rounded-xl border border-line bg-card p-5 flex gap-4">
                  {f.foto && /* eslint-disable-next-line @next/next/no-img-element */
                    <img {...imgProps(f.foto, '72px', [144])} alt={f.nome} loading="lazy" className="w-[72px] h-[72px] rounded-full object-cover flex-none bg-line/50" />}
                  <div className="min-w-0">
                    <Link href={fotografoPath(f.slug, lang)} className="font-cooper font-semibold text-ink text-[17px] hover:text-primary">{f.nome}</Link>
                    {luogoFotografo(f, lang) && <p className="font-sans text-[13px] text-meta">{luogoFotografo(f, lang)}</p>}
                    {bio &&<p className="font-sans text-[14px] leading-5 text-corpo mt-1 line-clamp-4">{bio}</p>}
                    <p className="font-sans text-[13px] mt-2 flex flex-wrap gap-x-3 gap-y-1">
                      <Link href={fotografoPath(f.slug, lang)} className="text-primary font-semibold hover:underline">{FOTOGRAFI_TUTTE[lang]} ›</Link>
                      {linkFotografo(f, lang).map(l => <a key={l.href} href={l.href} target="_blank" rel="noopener" className="text-meta hover:text-primary">{l.label} ↗</a>)}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      <div className="mt-10 rounded-xl border border-line bg-card p-6">
        <div className="font-cooper font-bold text-ink text-[16px] mb-1">Tuttoitalia GmbH</div>
        <p className="font-sans text-[15px] leading-6 text-corpo">Hermetschloostrasse 77, 8048 Zürich · Svizzera</p>
        <p className="font-sans text-[15px] leading-6 text-corpo">{t.telefono}: <a href="tel:+41445063052" className="text-primary hover:underline">+41 (0)44 506 30 52</a></p>
        <p className="font-sans text-[15px] leading-6 mt-1"><a href={`${home}contatti`} className="text-primary font-cooper font-semibold hover:underline">{t.scrivici}</a> · <a href={PUBBLICITA_HREF[lang]} className="text-primary font-cooper font-semibold hover:underline">{t.pubblicita}</a></p>
      </div>
    </div>
  )
}
