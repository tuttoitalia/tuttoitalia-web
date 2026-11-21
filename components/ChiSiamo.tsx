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
  titolo: string; intro1: string; intro2: string; vision: string
  statsL: string[]; cosaH: string; cosaP: string
  canaliH: string; canali: { titolo: string; voci: string[] }[]
  teamH: string; telefono: string; scrivici: string; pubblicita: string
  anniH: string; anniP: string; anniCta: string
}

const T: Record<Lang, Testi> = {
  it: {
    titolo: 'Chi siamo',
    intro1: 'tuttoItalia.ch è il portale di riferimento per gli italiani in Svizzera: attualità, eventi, cultura, gastronomia, sport e servizi, in italiano, tedesco, francese e inglese. In Svizzera vivono oltre 650\'000 persone con passaporto italiano: è la comunità che conosciamo e raccontiamo dal 2003.',
    intro2: 'Siamo una media company italiana con sede a Zurigo, nata nel 2003 come primo giornale online in lingua italiana. Oltre alle normali rubriche del giornale, comunichiamo per conto delle aziende promuovendo prodotti e servizi agli italiani in Svizzera e agli appassionati d’Italia.',
    vision: '«Promuovere gli artigiani italiani all’estero attraverso il giornale Tuttoitalia.»',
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
    intro1: 'tuttoItalia.ch ist das Referenzportal für die Italiener in der Schweiz: Aktuelles, Veranstaltungen, Kultur, Gastronomie, Sport und Dienstleistungen, auf Italienisch, Deutsch, Französisch und Englisch. In der Schweiz leben über 650\'000 Menschen mit italienischem Pass: Diese Gemeinschaft kennen und begleiten wir seit 2003.',
    intro2: 'Wir sind ein italienisches Medienunternehmen mit Sitz in Zürich, gegründet 2003 als erste Online-Zeitung in italienischer Sprache. Neben den redaktionellen Rubriken kommunizieren wir im Auftrag von Unternehmen und bewerben Produkte und Dienstleistungen bei den Italienern in der Schweiz und bei Italien-Begeisterten.',
    vision: '«Italienische Handwerkskunst im Ausland fördern – über die Zeitung Tuttoitalia.»',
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
    intro1: 'tuttoItalia.ch est le portail de référence pour les Italiens en Suisse : actualité, événements, culture, gastronomie, sport et services, en italien, allemand, français et anglais. Plus de 650\'000 personnes titulaires d’un passeport italien vivent en Suisse : c’est la communauté que nous connaissons et racontons depuis 2003.',
    intro2: 'Nous sommes une media company italienne basée à Zurich, née en 2003 comme le premier journal en ligne en langue italienne. Au-delà des rubriques du journal, nous communiquons pour le compte des entreprises en promouvant produits et services auprès des Italiens en Suisse et des passionnés d’Italie.',
    vision: '« Promouvoir les artisans italiens à l’étranger à travers le journal Tuttoitalia. »',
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
    intro1: 'tuttoItalia.ch is the reference portal for Italians in Switzerland: news, events, culture, food, sport and services, in Italian, German, French and English. More than 650\'000 people with an Italian passport live in Switzerland: this is the community we have known and written about since 2003.',
    intro2: 'We are an Italian media company based in Zurich, founded in 2003 as the first online newspaper in the Italian language. Beyond the usual sections, we communicate on behalf of companies, promoting products and services to Italians in Switzerland and Italy enthusiasts.',
    vision: '“Promoting Italian craftsmanship abroad through the Tuttoitalia newspaper.”',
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

      <div className="article-body max-w-3xl mt-10">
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
