import Link from 'next/link'
import {
  articoliByLang, articoliHome, leggiDi, diAutore, articoliInEvidenza, articoliConVideo,
  categoriePrincipali, categoriaBySlug, articoliByCategoriaLang, articoliPerZona, articoliItalia, CINEMA_SLUG, type Lang, type Articolo,
} from '@/lib/content'
import type { ZonaFascia } from '@/lib/regioni'
import { coordArticolo } from '@/lib/luoghi-coord'
import DallaTuaRegione, { type CardRegione } from '@/components/DallaTuaRegione'
import ArticleCard from '@/components/ArticleCard'
import HomeLavoro from '@/components/lavoro/HomeLavoro'
import { stileFoto, latoTesto, stileFotoCentrata, larghezzaFotoPiccola, stileFotoNonIngrandita } from '@/lib/foto-focus'
import BannerSlot from '@/components/BannerSlot'
import BackgroundBanner from '@/components/BackgroundBanner'
import NewsletterForm from '@/components/NewsletterForm'
import { rubricheHome, blocchiHome, quantitaHome } from '@/lib/impostazioni'
import { imgProps } from '@/lib/img'
import { colonneGriglia } from '@/lib/griglia'

// Una fascia di home costruita su una rubrica scelta a mano nel gestionale.
function sezioneDaSlug(slug: string, lang: Lang) {
  const cat = categoriaBySlug(slug)
  if (!cat) return null
  // Filtra SEMPRE per lingua: una rubrica scelta a mano non deve mai mischiare le
  // versioni tradotte dello stesso articolo sulla home di un'altra lingua.
  const articoli = articoliByCategoriaLang(slug, lang, 30).filter(a => !a.scaduto).slice(0, quantitaHome().rubrica)
  return articoli.length ? { cat, articoli } : null
}

const L: Record<Lang, {
  ultime: string; evidenza: string; video: string; cinema: string;
  eventiBox: string; nlTitolo: string; nlTesto: string; scopri: string;
}> = {
  it: { ultime: 'Ultime News', evidenza: 'News in evidenza', video: 'Video della settimana', cinema: 'Al cinema', eventiBox: 'Scopri tutti gli eventi', nlTitolo: 'Iscriviti alla nostra newsletter', nlTesto: 'Ricevi una sintesi mensile delle nostre storie più importanti direttamente nella tua casella di posta.', scopri: 'Scopri di più' },
  de: { ultime: 'Aktuelle News', evidenza: 'Im Fokus', video: 'Video der Woche', cinema: 'Im Kino', eventiBox: 'Alle Veranstaltungen entdecken', nlTitolo: 'Abonniere unseren Newsletter', nlTesto: 'Erhalte monatlich eine Zusammenfassung unserer wichtigsten Geschichten direkt in dein Postfach.', scopri: 'Mehr erfahren' },
  fr: { ultime: 'Dernières nouvelles', evidenza: 'À la une', video: 'Vidéo de la semaine', cinema: 'Au cinéma', eventiBox: 'Découvrir tous les événements', nlTitolo: 'Abonne-toi à notre newsletter', nlTesto: 'Reçois chaque mois un résumé de nos histoires les plus importantes directement dans ta boîte mail.', scopri: 'En savoir plus' },
  en: { ultime: 'Latest news', evidenza: 'Featured news', video: 'Video of the week', cinema: 'At the cinema', eventiBox: 'Discover all events', nlTitolo: 'Subscribe to our newsletter', nlTesto: 'Receive a monthly digest of our most important stories straight to your inbox.', scopri: 'Discover more' },
}

// "di La Redazione" è un autore generico/redazionale: in prima pagina non lo
// mostriamo (è rumore; le firme vere restano).
const genericoReda = (n?: string | null) => !!n && /redazione|redaktion|rédaction|newsroom/i.test(n)

function MetaRow({ a, mostraReda = false }: { a: Articolo; mostraReda?: boolean }) {
  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {a.category_name && a.category_slug && (
        <Link href={`/rubrica/${a.category_slug}`} className="uppercase-cat hover:text-primary">
          {a.category_name.replace(/\s*\([^)]*\)\s*$/, '')}
        </Link>
      )}
      {a.author && (mostraReda || !genericoReda(a.author)) && <span className="meta-text">{diAutore(a)} {(genericoReda(a.author) ? a.author.replace(/^La\s+/i, '') : a.author).replace(/\s*\([^)]*\)\s*$/, '')}</span>}
    </div>
  )
}

// Crop della foto grande: quello scelto nel gestionale o quello automatico (volti in
// alto, scripts/hero-crop.mjs), lo stesso della hero dell'articolo. Vale solo quando
// si mostra proprio la foto grande (la copertina e' un'altra immagine).
// Ogni spazio passa la SUA proporzione (larghezza/altezza su schermo largo): il crop
// si calcola dal punto focale della foto mostrata (grande o copertina).
const posFoto = (a: Articolo, src: string | null | undefined, ratio: number) =>
  !src ? undefined
  : src === a.image ? stileFoto(a.focus_image, ratio, a.foto_pos_y)
  : src === a.thumb ? stileFoto(a.focus_thumb, ratio)
  : undefined

// Foto dell'articolo principale in prima pagina. Formato scelto nel gestionale
// (Foto piccola > Formato in prima pagina): quadrata (default), verticale 4:5, orizzontale 16:9 o
// intera senza tagli. La parte da tenere scelta a mano vince; altrimenti si
// seguono i volti in tutte e due le direzioni (una locandina larga in un quadrato
// viene tagliata ai lati, non sopra e sotto).
function FotoPrincipale({ a }: { a: Articolo }) {
  const src = a.thumb || a.image
  if (!src) return null
  const formato = a.thumb_formato || 'quadrata'
  const piccola = larghezzaFotoPiccola(src === a.thumb ? a.focus_thumb : a.focus_image)
  if (formato === 'intera' || piccola) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img {...imgProps(src, '(min-width: 1024px) 560px, 100vw', [480, 640, 960, 1200])} alt={a.title} fetchPriority="high" className="w-full h-auto block bg-line" style={stileFotoNonIngrandita(src === a.thumb ? a.focus_thumb : a.focus_image)} />
  }
  const ratio = formato === 'verticale' ? 0.8 : formato === 'orizzontale' ? 16 / 9 : 1
  const focus = src === a.thumb ? a.focus_thumb : a.focus_image
  const manuale = a.thumb_pos_x != null || a.thumb_pos_y != null
  const stile = manuale ? { objectPosition: `${a.thumb_pos_x ?? 50}% ${a.thumb_pos_y ?? 50}%` } : stileFotoCentrata(focus, ratio)
  // Una foto larga tagliata a quadrato mostra solo una parte della sua larghezza: si
  // chiede la versione piu' grande, se no la parte visibile arriva sgranata.
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img {...imgProps(src, '(min-width: 1024px) 1200px, 200vw', [640, 960, 1200, 1600, 2000])} alt={a.title} fetchPriority="high"
      className={`w-full ${formato === 'verticale' ? 'aspect-[4/5]' : formato === 'orizzontale' ? 'aspect-video' : 'aspect-square'} object-cover block bg-line`} style={stile} />
  )
}

// Hero a tutto schermo "News in evidenza" (fullscreen-post del sito storico).
// Etichetta sopra la foto, meta + titolo + "Leggi l'articolo" sottolineato in
// basso sopra lo scrim, come su www.tuttoitalia.ch.
function FullscreenHero({ a, label, lang }: { a: Articolo; label: string; lang: Lang }) {
  const img = a.image || a.thumb
  if (!img) return null
  // Le scritte vanno dal lato opposto ai volti (su schermo largo; su mobile stanno in basso a tutta larghezza)
  const destra = latoTesto(img === a.image ? a.focus_image : a.focus_thumb, 2.57) === 'destra'
  return (
    <section className="bg-night pt-6 pb-0">
      <div className="container-tt">
        <div className="mb-4">
          <span className="inline-block bg-[#ffd400] text-[#1b1b1b] font-cooper font-bold text-[17px] leading-none px-3.5 py-2 rounded">{label}</span>
        </div>
      </div>
      <Link href={`/news/${a.slug}`} className="block relative zoom-foto">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img {...imgProps(img, '100vw', [640, 960, 1200, 1600, 2000])} alt={a.title} loading="lazy" className="w-full h-[420px] sm:h-[560px] max-h-[650px] object-cover" style={posFoto(a, img, 2.57)} />
        <div className="scrim" />
        <div className="absolute bottom-0 left-0 right-0 z-10">
          <div className="container-tt pb-8 sm:pb-14">
            {/* A destra si sposta il BLOCCO (volto a sinistra), ma il testo resta allineato a sinistra: si legge meglio */}
            <div className={`max-w-3xl ${destra ? 'sm:ml-auto' : ''}`}>
              <span className="font-cooper font-bold text-[12px] tracking-[.1em] uppercase text-white">{a.category_name?.replace(/\s*\([^)]*\)\s*$/, '')}</span>
              {a.author && !genericoReda(a.author) && <div className="text-white/80 font-sans text-[14px] mt-1">{diAutore(a)} {a.author.replace(/\s*\([^)]*\)\s*$/, '')}</div>}
              <h2 className="font-cooper font-bold text-[28px] leading-8 sm:text-[45px] sm:leading-[52px] text-white mt-2 mb-3">{a.title}</h2>
              <span className="inline-block font-cooper font-semibold text-[15px] text-white underline underline-offset-4 decoration-1">
                {leggiDi(a)}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </section>
  )
}

export default function HomeLocale({ lang }: { lang: Lang }) {
  const t = L[lang]
  // Digest di prima pagina nell'ordine deciso dal pannello «Anteprima Home»
  // (home_pos a mano, poi per data). Gli hero in evidenza restano su evidenza_pos.
  const arts = articoliHome(lang)
  const evid = articoliInEvidenza(lang, 3)
  const featured = evid[0] ?? arts[0]
  const hero1 = evid[1]
  const hero2 = evid[2]

  const usati = new Set<string>([featured?.slug, hero1?.slug, hero2?.slug].filter(Boolean) as string[])
  const resto = arts.filter(a => !usati.has(a.slug))
  // Quante notizie per sezione: si decide nell'Anteprima Home del gestionale (lib/impostazioni.ts)
  const Q = quantitaHome()
  const ultime = resto.slice(0, Q.ultime)                        // colonna "Ultime News" accanto alla notizia principale
  const sidebarMini = resto.slice(Q.ultime, Q.ultime + Q.colonna) // mini-articoli colonna destra

  // Fascia «Dalla tua regione»: notizie della macrozona del visitatore (risolta nel browser).
  // Mai le stesse della prima pagina (featured, Ultime News, sidebar, hero in evidenza):
  // si prendono le successive notizie locali non ancora mostrate.
  const inPrimaPagina = new Set<string>([featured, hero1, hero2, ...ultime, ...sidebarMini].filter(Boolean).map(a => a!.slug))
  const slimCard = (a: Articolo): CardRegione => ({ id: a.id, slug: a.slug, title: a.title, thumb: a.thumb || a.image, category_name: a.category_name , pos: stileFoto(a.thumb ? a.focus_thumb : a.focus_image, 1.9)?.objectPosition ?? null, geo: coordArticolo(a.title, a.subtitle) })
  // Prima le notizie locali degli ultimi 4 mesi; se non bastano a riempire la fascia
  // (zone con poche notizie, es. Svizzera italiana) si completa con quelle dell'ultimo anno,
  // altrimenti la fascia sparirebbe del tutto per chi abita in quella zona.
  const locali = (z: ZonaFascia) => {
    const scegli = (giorni: number) => (z === 'italia' ? articoliItalia(lang, 60, giorni) : articoliPerZona(lang, z, 60, giorni)).filter(a => !inPrimaPagina.has(a.slug))
    const recenti = scegli(120)
    const visti = new Set(recenti.map(a => a.slug))
    const tutte = recenti.length >= Q.regione ? recenti : [...recenti, ...scegli(365).filter(a => !visti.has(a.slug))]
    // Il triplo delle notizie da mostrare: con una posizione scelta dal lettore il componente
    // mette prima le piu' vicine (si vedono comunque solo Q.regione).
    return tutte.slice(0, Q.regione * 3).map(slimCard)
  }
  // Chi si collega dall'Italia non vede mai una zona svizzera: solo notizie sull'Italia, o niente.
  const perZona = { italiana: locali('italiana'), francese: locali('francese'), tedesca: locali('tedesca'), italia: locali('italia') } as Record<ZonaFascia, CardRegione[]>

  const video = articoliConVideo(lang, Q.video)
  // Rubriche in home: quelle scelte nel gestionale (in quell'ordine); se non
  // ne e' stata scelta nessuna, restano le tre con piu' articoli.
  const blocchi = blocchiHome()
  const scelte = rubricheHome(lang)
  const automatiche = categoriePrincipali(lang, 3)
  const sezioni = (scelte.length
    ? scelte.map(slug => automatiche.find(x => x.cat.slug === slug) ?? sezioneDaSlug(slug, lang)).filter(Boolean) as typeof automatiche
    : automatiche
  ).map(x => ({ ...x, articoli: x.articoli.filter(a => !a.scaduto) })) // niente appuntamenti gia' passati in home
  const cinemaArts = arts.filter(a => a.category_slug === CINEMA_SLUG[lang]).slice(0, Q.cinema)

  return (
    <div>
      {/* ===== Fascia «Dalla tua regione» (personalizzata lato browser) ===== */}
      <div className="pt-3"><DallaTuaRegione lang={lang} perZona={perZona} quante={Q.regione} /></div>

      {/* ===== Digest principale (frront-page del sito storico) ===== */}
      <div className="border-t-[1.5px] border-line pt-3">
        <div className="container-tt">
          <div className="grid lg:grid-cols-[1fr_.33fr] gap-[30px]">

            {/* colonna sinistra: featured grande + Ultime News.
                flex-column stirata (dalla griglia esterna) all'altezza della colonna destra,
                così la griglia interna può crescere e il featured resta fisso per tutto il digest. */}
            <div className="lg:flex lg:flex-col">{/* senza rientro: la notizia principale parte allineata a logo, menu e «Dalla tua regione» */}
              <div className="relative grid md:grid-cols-[.8fr_.55fr] gap-[27px] items-start lg:grow">
                {/* articolo in evidenza: resta fisso mentre le colonne scorrono, poi si sblocca alla fine (come il sito storico) */}
                {featured && (
                  <div className="lg:self-start lg:sticky lg:top-[calc(var(--hdr-h,72px)+8px)]">
                    <Link href={`/news/${featured.slug}`} className="block zoom-foto">
                      <FotoPrincipale a={featured} />
                    </Link>
                    <div className="mt-3">
                      <MetaRow a={featured} />
                      <Link href={`/news/${featured.slug}`} className="block group">
                        <h1 className="font-cooper text-[26px] leading-8 sm:text-[38px] sm:leading-[42px] font-bold text-ink mt-2 mb-2 group-hover:text-primary transition-colors">
                          {featured.title}
                        </h1>
                        {featured.subtitle && <p className="font-sans text-[16px] leading-6 text-corpo mb-2 line-clamp-3">{featured.subtitle}</p>}
                      </Link>
                      <Link href={`/news/${featured.slug}`} className="leggi">{leggiDi(featured)}</Link>
                    </div>
                  </div>
                )}

                {/* colonna Ultime News: scorre (allineata in alto), non sticky */}
                <div className="lg:self-start">
                  <div className="bordered-title !border-t-0 !pt-2.5 !mb-4">
                    <Link href="/ultime-news"><h3 className="bt-heading hover:text-primary">{t.ultime}</h3></Link>
                  </div>
                  <div className="space-y-6">
                    {ultime.map((a, i) => (
                      <div key={a.id}>
                        <Link href={`/news/${a.slug}`} className="block zoom-foto">
                          {(a.thumb || a.image) && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img {...imgProps(a.thumb || a.image!, '(min-width: 1024px) 360px, 100vw', [320, 480, 640, 960])} alt={a.title} loading={i === 0 ? 'eager' : 'lazy'} className="w-full h-[210px] sm:h-[240px] object-cover" style={stileFotoNonIngrandita(a.thumb ? a.focus_thumb : a.focus_image, posFoto(a, a.thumb || a.image, 1.45))} />
                          )}
                        </Link>
                        <div className="mt-1.5">
                          <MetaRow a={a} mostraReda />
                          <Link href={`/news/${a.slug}`} className="block group">
                            <h4 className="card-title mt-1 group-hover:text-primary transition-colors">{a.title}</h4>
                          </Link>
                          <Link href={`/news/${a.slug}`} className="leggi mt-2 inline-block">{leggiDi(a)}</Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* colonna destra: eventi + mini articoli + banner (ad-sidebar) */}
            <aside>
              {/* box "Scopri tutti gli eventi" */}
              {blocchi.boxEventi && (
              <div className="text-center mb-8">
                <a href="https://concorsi.tuttoitalia.ch/CalendarioEventi" target="_blank" rel="noopener noreferrer" className="block group">
                  <h3 className="bt-heading font-cooper text-[22px] font-bold text-ink group-hover:text-primary mb-4">{t.eventiBox}</h3>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/eventi-svizzera.jpg" alt="Eventi italiani in Svizzera" loading="lazy" className="w-full max-w-[380px] mx-auto" />
                </a>
              </div>

              )}

              {/* mini articoli sidebar */}
              <div className="space-y-5">
                {sidebarMini.map(a => (
                  <div key={a.id} className="border-b border-line pb-4 text-center">
                    <Link href={`/news/${a.slug}`} className="block group">
                      {(a.thumb || a.image) && (
                        <span className="block zoom-foto">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img {...imgProps(a.thumb || a.image!, '(min-width: 1024px) 320px, 100vw', [320, 480, 640])} alt={a.title} loading="lazy" className="w-full h-[120px] object-cover" style={stileFotoNonIngrandita(a.thumb ? a.focus_thumb : a.focus_image, posFoto(a, a.thumb || a.image, 2.54))} />
                        </span>
                      )}
                      <h4 className="card-title mt-2 group-hover:text-primary transition-colors">{a.title}</h4>
                    </Link>
                  </div>
                ))}
              </div>

              {/* banner sidebar (sticky come il sito storico) */}
              <div className="mt-10 lg:sticky lg:top-[calc(var(--hdr-h,72px)+8px)]">
                <BannerSlot slot="home-sidebar" variant="sidebar" lang={lang} label="top" />
              </div>
            </aside>
          </div>
        </div>
      </div>

      {/* ===== Banner orizzontale dopo il digest (section-32) ===== */}
      <section className="mt-10 bg-line/60 py-8">
        <div className="container-tt">
          <BannerSlot slot="home-mid-1" variant="square" lang={lang} label="top" />
        </div>
      </section>

      {/* ===== Hero a tutto schermo #1 ===== */}
      {blocchi.heroEvidenza && hero1 && <FullscreenHero a={hero1} label={t.evidenza} lang={lang} />}

      {/* ===== Sezione scura: Video della settimana / Al cinema ===== */}
      {blocchi.sezioneVideo && (video.length > 0 || cinemaArts.length > 0) && (
        <section className="bg-night py-10">
          <div className="container-tt">
            <div className="grid lg:grid-cols-[.75fr_.6fr] gap-x-[54px] gap-y-10">
              {video.length > 0 && (
                <div>
                  <div className="bordered-title-white"><h3 className="bt-heading">{t.video}</h3></div>
                  <div className="space-y-8">
                    {video.map(a => (
                      <Link key={a.id} href={`/news/${a.slug}`} className="block relative group zoom-foto">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img {...imgProps(a.image || a.thumb!, '(min-width: 1024px) 50vw, 100vw', [480, 640, 960, 1200])} alt={a.title} loading="lazy" className="w-full max-h-[420px] object-cover" style={posFoto(a, a.image || a.thumb, 1.67)} />
                        <div className="scrim" />
                        {/* titolo e «Leggi l'articolo» sempre a sinistra, col tasto play (richiesta di Cirano) */}
                        <div className="absolute bottom-0 left-0 p-6 z-10 flex items-center gap-4">
                          <span className="w-[60px] h-[60px] rounded-full bg-card flex items-center justify-center flex-none group-hover:scale-105 transition-transform">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="#131313"><path d="M8 5v14l11-7z" /></svg>
                          </span>
                          <span className="block">
                            <span className="block font-cooper font-semibold text-white text-[18px] leading-6">{a.title}</span>
                            <span className="inline-block font-cooper font-semibold text-[14px] text-white underline underline-offset-4 decoration-1 mt-1.5">{leggiDi(a)}</span>
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              {cinemaArts.length > 0 && (
                <div>
                  <div className="bordered-title-white"><h3 className="bt-heading">{t.cinema}</h3></div>
                  <div className="space-y-7">
                    {cinemaArts.map(a => (
                      <Link key={a.id} href={`/news/${a.slug}`} className="flex items-start gap-5 border-b border-white/15 pb-7 group">
                        {(a.cinema_cover || a.thumb || a.image) && (
                          <span className="w-[82px] h-[116px] flex-none block zoom-foto">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img {...imgProps(a.cinema_cover || a.thumb || a.image!, '(min-width: 1024px) 33vw, 100vw', [320, 480, 640, 960])} alt={a.title} loading="lazy" className="w-full h-full object-cover" />
                          </span>
                        )}
                        <div>
                          <span className="font-cooper font-bold text-[12px] tracking-[.1em] uppercase text-primary">{a.category_name?.replace(/\s*\([^)]*\)\s*$/, '')}</span>
                          <h4 className="font-cooper font-semibold text-white text-[17px] leading-[22px] mt-1 mb-2 group-hover:underline">{a.title}</h4>
                          <span className="inline-block font-cooper font-semibold text-[14px] text-white underline underline-offset-4 decoration-1">{t.scopri}</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ===== Banner dopo la sezione video ===== */}
      <section className="my-10">
        <div className="container-tt">
          <BannerSlot slot="home-mid-2" variant="square" lang={lang} label="top" />
        </div>
      </section>

      {/* ===== Background banner #2 a tutta larghezza (si rivela scrollando) ===== */}
      <BackgroundBanner slot="home-bg-2" />

      {/* ===== Sezioni per rubrica (Motori / Eventi e concerti / Turismo del sito storico) ===== */}
      {sezioni[0] && (
        <section className="container-tt mb-14">
          <div className="bordered-title"><h3 className="bt-heading">{sezioni[0].cat.name.replace(/\s*\([^)]*\)\s*$/, '')}</h3></div>
          <div className={`grid sm:grid-cols-2 ${colonneGriglia(Q.rubrica)} gap-x-[37px] gap-y-10`}>
            {sezioni[0].articoli.slice(0, Q.rubrica).map(a => <ArticleCard key={a.id} a={a} cover />)}
          </div>
        </section>
      )}

      {/* ===== Offerte di lavoro (bacheca /lavoro), solo se ce ne sono ===== */}
      <HomeLavoro lang={lang} />

      {sezioni[1] && (
        <section className="container-tt mb-14">
          <div className="bordered-title"><h3 className="bt-heading">{sezioni[1].cat.name.replace(/\s*\([^)]*\)\s*$/, '')}</h3></div>
          <div className={`grid sm:grid-cols-2 ${colonneGriglia(Q.rubrica)} gap-x-[37px] gap-y-10`}>
            {sezioni[1].articoli.slice(0, Q.rubrica).map(a => <ArticleCard key={a.id} a={a} cover />)}
          </div>
        </section>
      )}

      {/* ===== Hero a tutto schermo #2 ===== */}
      {blocchi.heroEvidenza && hero2 && <FullscreenHero a={hero2} label={t.evidenza} lang={lang} />}

      {sezioni[2] && (
        <section className="container-tt mb-14">
          <div className="bordered-title"><h3 className="bt-heading">{sezioni[2].cat.name.replace(/\s*\([^)]*\)\s*$/, '')}</h3></div>
          <div className={`grid sm:grid-cols-2 ${colonneGriglia(Q.rubrica)} gap-x-[37px] gap-y-10`}>
            {sezioni[2].articoli.slice(0, Q.rubrica).map(a => <ArticleCard key={a.id} a={a} cover />)}
          </div>
        </section>
      )}

      {/* ===== Banner prima della newsletter ===== */}
      <section className="my-10">
        <div className="container-tt">
          <BannerSlot slot="home-bottom" variant="square" lang={lang} label="top" />
        </div>
      </section>

      {/* ===== Newsletter (sezione scura come il sito storico) ===== */}
      {blocchi.newsletter && (
      <section className="bg-night py-24 sm:py-[150px]">
        <div className="container-tt">
          <div className="max-w-[635px] mx-auto text-center">
            <h4 className="font-cooper font-bold text-white text-[32px] leading-10 sm:text-[48px] sm:leading-[55px] tracking-[-.02em] mb-4">{t.nlTitolo}</h4>
            <p className="font-sans font-light text-white/90 text-[18px] sm:text-[20px] leading-7 mb-10">{t.nlTesto}</p>
            <NewsletterForm lang={lang} />
          </div>
        </div>
      </section>
      )}
    </div>
  )
}
