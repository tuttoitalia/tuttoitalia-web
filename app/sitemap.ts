import type { MetadataRoute } from 'next'
import { PUBBLICITA_HREF } from '@/lib/i18n'
import { pagineGallerieLingua } from '@/lib/foto'
import { fotografi } from '@/lib/fotografi'
import { pagineNuove } from '@/lib/impostazioni'
import { tuttiArticoli, tutteCategorie, tutteTag, articoliByTag, tagIndicizzabile, autoriProfili } from '@/lib/content'
import { pagineExtra, hrefPagina, articoliRubrica } from '@/lib/rubrica-pagine'
import { offerteStatiche, lingueOfferta, urlOfferta } from '@/lib/lavoro-dati'
import { LAVORO_PUBBLICO } from '@/lib/lavoro-lancio'
import { anniArchivio } from '@/lib/archivio'
import { tuttiEventi, eventiArchivio, eventoUrl } from '@/lib/eventi'
import { tuttiHub, eventiDelHub, hubUrl } from '@/lib/eventi-hub'
import { elencoArtisti, schedaArtista } from '@/lib/artista-evento'
import { artistiUrlL } from '@/lib/eventi-i18n'
import { tutteLeTappe } from '@/lib/tappe'
import { tuttiConcorsi, faseConcorso } from '@/lib/concorsi'
import { LINGUE_CONC, percorsoConc } from '@/components/concorsi/lingua'
import { GASTRONOMIA } from '@/components/rubrica/testi'
import { DISPONIBILI } from '@/lib/guida-citta'
import { fotoSitemap } from '@/lib/guida-seo'
import { videoDiArticolo } from '@/lib/schema'

const BASE = 'https://www.tuttoitalia.ch'

export const dynamic = 'force-static'

// Eventi: dal 14.10.2026 stanno qui (www.tuttoitalia.ch/eventi), non piu' sul sottodominio
// eventi.tuttoitalia.ch. Stessa scelta della vecchia sitemap del sottosito: hub solo se
// oggi hanno eventi (gli altri sono noindex), schede in archivio solo se non "brevi".

// data per <lastmod>: solo se leggibile e non nel futuro
const dataValida = (v: string | null | undefined): Date | null => {
  const t = v ? Date.parse(v) : NaN
  return Number.isFinite(t) && t <= Date.now() ? new Date(t) : null
}

export default function sitemap(): MetadataRoute.Sitemap {
  const concorsi = tuttiConcorsi()
  const statiche: MetadataRoute.Sitemap = [
    { url: `${BASE}/`, changeFrequency: 'hourly', priority: 1 },
    { url: `${BASE}/de`, changeFrequency: 'hourly', priority: 0.9 },
    { url: `${BASE}/fr`, changeFrequency: 'hourly', priority: 0.9 },
    { url: `${BASE}/en`, changeFrequency: 'hourly', priority: 0.9 },
    { url: `${BASE}/ultime-news`, changeFrequency: 'hourly', priority: 0.9 },
    { url: `${BASE}/archivio`, changeFrequency: 'weekly', priority: 0.5 },
    { url: `${BASE}/tags`, changeFrequency: 'weekly', priority: 0.5 },
    ...anniArchivio().map(({ anno }) => ({ url: `${BASE}/archivio/${anno}`, changeFrequency: 'monthly' as const, priority: 0.4 })),
    // ultime news, archivio, indice dei tag e lavora con noi in de/fr/en (dal 21.10.2026):
    // le pagine d'anno solo per gli anni con articoli in quella lingua (lib/archivio.ts)
    ...(['de', 'fr', 'en'] as const).flatMap(l => [
      { url: `${BASE}/${l}/ultime-news`, changeFrequency: 'hourly' as const, priority: 0.8 },
      { url: `${BASE}/${l}/archivio`, changeFrequency: 'weekly' as const, priority: 0.5 },
      { url: `${BASE}/${l}/tags`, changeFrequency: 'weekly' as const, priority: 0.5 },
      ...anniArchivio(l).map(({ anno }) => ({ url: `${BASE}/${l}/archivio/${anno}`, changeFrequency: 'monthly' as const, priority: 0.4 })),
    ]),
    ...['', '/de', '/fr', '/en'].map(p => ({ url: `${BASE}${p}/lavora-con-noi`, changeFrequency: 'weekly' as const, priority: 0.5 })),
    // guida ristoranti e pizzerie: pagina generale e una per citta, nelle 4 lingue, con le foto dei locali
    ...GASTRONOMIA.flatMap(slug => [
      { url: `${BASE}/rubrica/${slug}/guida`, changeFrequency: 'weekly' as const, priority: 0.7, images: fotoSitemap() },
      ...DISPONIBILI.map(c => ({ url: `${BASE}/rubrica/${slug}/guida/${c.k}`, changeFrequency: 'weekly' as const, priority: 0.7, images: fotoSitemap(c.k) })),
    ]),
    { url: `${BASE}/chiedi`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE}/de/chiedi`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${BASE}/fr/chiedi`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${BASE}/en/chiedi`, changeFrequency: 'monthly', priority: 0.5 },
    // pubblicità nelle 4 lingue, ognuna col suo indirizzo (/pubblicita, /de/werbung, /fr/publicite, /en/advertising)
    ...Object.values(PUBBLICITA_HREF).map(p => ({ url: `${BASE}${p}`, changeFrequency: 'monthly' as const, priority: 0.6 })),
    // foto: tutte le gallerie + quelle del vecchio sito (solo in italiano)
    ...['', '/de', '/fr', '/en'].map(p => ({ url: `${BASE}${p}/foto`, changeFrequency: 'weekly' as const, priority: 0.6 })),
    // una pagina galleria per notizia e per lingua (lib/foto.ts)
    // <lastmod> = data della galleria (02.11.2026: 1.249 gallerie erano senza data nella sitemap)
    ...(['it', 'de', 'fr', 'en'] as const).flatMap(l => pagineGallerieLingua(l).map(g => ({ url: `${BASE}${l === 'it' ? '' : `/${l}`}/foto/${g.slug}`, ...(dataValida(g.data) ? { lastModified: dataValida(g.data)! } : {}), changeFrequency: 'monthly' as const, priority: 0.5 }))),
    // pagine create nella Regia del sito (lib/impostazioni.ts), nelle 4 lingue
    ...pagineNuove().flatMap(p => ['', '/de', '/fr', '/en'].map(l => ({ url: `${BASE}${l}/pagina/${p.slug}`, changeFrequency: 'monthly' as const, priority: 0.4 }))),
    // pagine dei fotografi nelle 4 lingue (lib/fotografi.ts)
    ...fotografi().flatMap(f => ['', '/de', '/fr', '/en'].map(p => ({ url: `${BASE}${p}/fotografi/${f.slug}`, changeFrequency: 'weekly' as const, priority: 0.5 }))),
    // pagine dei collaboratori nelle 4 lingue
    ...autoriProfili().flatMap(a => ['', '/de', '/fr', '/en'].map(p => ({ url: `${BASE}${p}/team/${a.slug}`, changeFrequency: 'monthly' as const, priority: 0.4 }))),
    ...['', '/de', '/fr', '/en'].map(p => ({ url: `${BASE}${p}/linee-editoriali`, changeFrequency: 'yearly' as const, priority: 0.4 })),
    { url: `${BASE}/chi-siamo`, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${BASE}/de/chi-siamo`, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${BASE}/fr/chi-siamo`, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${BASE}/en/chi-siamo`, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${BASE}/membri`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE}/de/membri`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE}/fr/membri`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE}/en/membri`, changeFrequency: 'monthly', priority: 0.6 },
    // Bacheca Lavoro: in sitemap solo dopo il lancio (lib/lavoro-lancio.ts)
    ...(LAVORO_PUBBLICO ? [
      ...['', '/de', '/fr', '/en'].map(p => ({ url: `${BASE}${p}/lavoro`, changeFrequency: 'daily' as const, priority: 0.6 })),
      ...['', '/de', '/fr', '/en'].map(p => ({ url: `${BASE}${p}/lavoro/pubblica`, changeFrequency: 'monthly' as const, priority: 0.4 })),
      ...offerteStatiche().flatMap(o => lingueOfferta(o).map(l => ({ url: urlOfferta(o.slug, l), lastModified: o.pubblicato_at || undefined, changeFrequency: 'daily' as const, priority: 0.7 }))),
    ] : []),
    { url: `${BASE}/mercatino`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/de/mercatino`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/fr/mercatino`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/en/mercatino`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/biglietti`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/de/biglietti`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/fr/biglietti`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/en/biglietti`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/immobiliare`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/de/immobiliare`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/fr/immobiliare`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/en/immobiliare`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/case-vacanza`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/de/case-vacanza`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/fr/case-vacanza`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/en/case-vacanza`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/incontri`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/de/incontri`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/fr/incontri`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/en/incontri`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/sport-coni`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/de/sport-coni`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/fr/sport-coni`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/en/sport-coni`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/benessere`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/de/benessere`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/fr/benessere`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/en/benessere`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/alimentazione`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/de/alimentazione`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/fr/alimentazione`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/en/alimentazione`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/beauty`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/de/beauty`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/fr/beauty`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/en/beauty`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${BASE}/contatti`, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${BASE}/de/contatti`, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${BASE}/fr/contatti`, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${BASE}/en/contatti`, changeFrequency: 'yearly', priority: 0.4 },
    // L'elenco /concorsi e' noindex quando non c'e' nessun concorso (app/concorsi/page.tsx: attivi + terminati
    // = tutti i concorsi non in bozza): in quel caso resta fuori anche dalla sitemap, come gli altri hub vuoti.
    // Dal 19.10.2026 in quattro lingue: /concorsi /wettbewerbe /concours /contests (components/concorsi/lingua.ts).
    ...(concorsi.length > 0 ? LINGUE_CONC.map(l => ({ url: `${BASE}${percorsoConc(l)}`, changeFrequency: 'weekly' as const, priority: 0.5 })) : []),
    // Una pagina per ogni concorso non in bozza (l'export legge solo pubblicati, chiusi ed estratti):
    // quelli in corso con priorita' piu' alta, quelli finiti restano come archivio dei vincitori.
    ...concorsi.flatMap(c => LINGUE_CONC.map(l => {
      const inCorso = ['aperto', 'non_ancora'].includes(faseConcorso(c))
      return {
        url: `${BASE}${percorsoConc(l, c.slug)}`,
        ...(c.updated_at ? { lastModified: c.updated_at } : {}),
        changeFrequency: inCorso ? 'daily' as const : 'monthly' as const,
        priority: inCorso ? 0.6 : 0.3,
      }
    })),
    { url: `${BASE}/impressum`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/de/impressum`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/fr/impressum`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/en/impressum`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/privacy`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/de/privacy`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/fr/privacy`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/en/privacy`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/condizioni`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/de/condizioni`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/fr/condizioni`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/en/condizioni`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/condizioni-generali`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/de/condizioni-generali`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/fr/condizioni-generali`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE}/en/condizioni-generali`, changeFrequency: 'yearly', priority: 0.3 },
  ]
  const rubriche: MetadataRoute.Sitemap = tutteCategorie().map(c => ({
    url: `${BASE}/rubrica/${c.slug}`, changeFrequency: 'daily', priority: 0.7,
  }))
  // Pagine successive delle rubriche (/rubrica/<slug>/pagina/<n>, n >= 2): l'archivio, 60 notizie
  // a pagina. Priorita' bassa perche' il contenuto vero sta negli articoli; "weekly" come tag e
  // articoli (la prima pagina della rubrica e' "daily"). lastModified = data della notizia piu'
  // recente della rubrica, come per i tag: ogni nuova notizia sposta di un posto tutto l'archivio.
  // pagineExtra() elenca solo le pagine che esistono davvero, le stesse di generateStaticParams.
  const archivio: MetadataRoute.Sitemap = pagineExtra().map(({ slug, n }) => {
    const ultima = articoliRubrica(slug)[0]?.date
    return { url: `${BASE}${hrefPagina(slug, n)}`, ...(ultima ? { lastModified: ultima } : {}), changeFrequency: 'weekly' as const, priority: 0.4 }
  })
  // Solo le pagine tag che sono davvero indicizzabili: elencare in sitemap una
  // pagina `noindex` significa mandare Google a scoprire URL che poi scarta, ed
  // e' esattamente cosi' che sul sito live si erano accumulate 4.413 pagine
  // "Rilevata, ma attualmente non indicizzata". La regola (soglia + niente etichette
  // composte) e' tagIndicizzabile() in lib/content.ts, la stessa del <meta robots>.
  const tag: MetadataRoute.Sitemap = tutteTag()
    .filter(t => tagIndicizzabile(t))
    .map(t => ({ t, arts: articoliByTag(t.slug) }))
    // lastModified = data dell'articolo piu' recente del tag: Google ripassa prima sulle
    // pagine che hanno davvero contenuti nuovi.
    .map(({ t, arts }) => {
      const ultima = arts.reduce((m, a) => (a.date && a.date > m ? a.date : m), '')
      return { url: `${BASE}/tags/${t.slug}`, ...(ultima ? { lastModified: ultima } : {}), changeFrequency: 'weekly' as const, priority: 0.5 }
    })
  // Ogni articolo porta con sé le sue foto (hero + galleria) come <image:image>
  // nella sitemap: è il modo con cui Google Immagini scopre e indicizza TUTTE le
  // foto del sito (massima copertura). Solo URL http(s), deduplicati, max 1000/pagina.
  const articoli: MetadataRoute.Sitemap = tuttiArticoli().map(a => {
    const imgs = [...new Set([a.image, ...(a.gallery || [])].filter((u): u is string => !!u && /^https?:\/\//i.test(u)))].slice(0, 1000)
    return {
      url: `${BASE}/news/${a.slug}`,
      lastModified: a.date ? new Date(a.date) : undefined,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
      ...(imgs.length ? { images: imgs } : {}),
      ...videoSitemap(a),
    }
  })
  // Ogni URL una volta sola: alcune rubriche tradotte (musik, events...) e qualche
  // articolo comparivano due volte nella sitemap.
  const visti = new Set<string>()
  const eventiArch = eventiArchivio()
  const eventi: MetadataRoute.Sitemap = [
    { url: `${BASE}/eventi`, changeFrequency: 'daily', priority: 0.9 },
    ...tuttiHub().filter(h => eventiDelHub(h).length > 0)
      .map(h => ({ url: hubUrl(h), changeFrequency: 'daily' as const, priority: 0.8 })),
    ...tuttiEventi().map(e => ({
      url: eventoUrl(e.slug), changeFrequency: 'weekly' as const, priority: 0.8,
      ...(dataValida(e.creato) ? { lastModified: dataValida(e.creato)! } : {}),
      ...(e.locandina && /^https?:\/\//i.test(e.locandina) ? { images: [e.locandina] } : {}),
    })),
    ...(eventiArch.length ? [{ url: `${BASE}/eventi/archivio`, changeFrequency: 'weekly' as const, priority: 0.5 }] : []),
  ]
  // Eventi passati: solo la pagina italiana. Le versioni /de|fr|en/eventi/<slug> di un evento in
  // archivio non vengono generate e l'.htaccess le manda in 301 sull'italiana: in sitemap erano
  // indirizzi che rimandano altrove (controllo SEO del 27.11.2026).
  const eventiArchIt: MetadataRoute.Sitemap = eventiArch.map(e => ({ url: eventoUrl(e.slug), ...(dataValida(e.creato) ? { lastModified: dataValida(e.creato)! } : {}), changeFrequency: 'yearly' as const, priority: 0.4 }))
  // Le stesse pagine in tedesco, francese e inglese (/de/eventi/...), ognuna con le sue sorelle
  // nelle altre lingue (hreflang anche nella sitemap, oltre che nell'HTML).
  const EV = `${BASE}/eventi`
  const lingue = (url: string) => Object.fromEntries((['it', 'de', 'fr', 'en'] as const)
    .map(l => [l, l === 'it' ? url : url.replace(EV, `${BASE}/${l}/eventi`)]))
  const eventiLingue: MetadataRoute.Sitemap = eventi.flatMap(v => (['it', 'de', 'fr', 'en'] as const).map(l => ({
    ...v,
    url: lingue(v.url)[l],
    // per le lingue tradotte si abbassa di poco la priorita': la pagina madre resta l'italiana
    ...(l === 'it' ? {} : { priority: Math.round(((v.priority ?? 0.5) - 0.1) * 10) / 10 }),
    alternates: { languages: lingue(v.url) },
  })))
  // Pagine degli artisti (/artisti, /artisti/<slug>) nelle quattro lingue; fuori quelle senza
  // date, articoli ne' eventi passati, che sono noindex (vedi components/artisti/PaginaArtista.tsx)
  let artisti: MetadataRoute.Sitemap = []
  try {
    const voci = elencoArtisti()
    const conContenuto = voci.filter(v => {
      const a = schedaArtista(v.slug, { maxArticoli: 0, maxGallerie: 0 })
      return !!a && (a.date.length > 0 || a.articoliTotale > 0 || a.passati.length > 0)
    })
    const pagine = [
      ...(voci.length ? [{ resto: '', priority: 0.7 }] : []),
      ...conContenuto.map(v => ({ resto: `/${v.slug}`, priority: 0.7 })),
      // pagine delle singole date del tour senza scheda evento (lib/tappe.ts)
      ...tutteLeTappe().map(x => ({ resto: `/${x.slug}/${x.tappa}`, priority: 0.6, mod: dataValida(x.aggiunta) })),
    ]
    artisti = pagine.flatMap(p => {
      const lingue = Object.fromEntries((['it', 'de', 'fr', 'en'] as const).map(l => [l, artistiUrlL(l, p.resto)]))
      return (['it', 'de', 'fr', 'en'] as const).map(l => ({
        url: lingue[l], ...((p as { mod?: Date | null }).mod ? { lastModified: (p as { mod?: Date | null }).mod! } : {}), changeFrequency: 'daily' as const,
        priority: l === 'it' ? p.priority : Math.round((p.priority - 0.1) * 10) / 10,
        alternates: { languages: lingue },
      }))
    })
  } catch { artisti = [] }
  return [...statiche, ...rubriche, ...archivio, ...eventiLingue, ...eventiArchIt, ...artisti, ...tag, ...articoli]
    .filter(e => !visti.has(e.url) && !!visti.add(e.url))
    .map(e => (e.images ? { ...e, images: e.images.map(xmlSicuro) } : e))
}

// <video:video> per i video degli articoli (21.11.2026): stessi dati del VideoObject della pagina
// (lib/schema.ts schemaVideo): Google Video li trova dalla sitemap senza aspettare di leggere la pagina.
// Next non codifica nulla nei campi video: testi e indirizzi passano da testoXml / xmlSicuro.
function videoSitemap(a: ReturnType<typeof tuttiArticoli>[number]) {
  if (!a.date) return {}
  const desc = (a.subtitle || a.title).slice(0, 2048)
  const videos = videoDiArticolo(a).map((v, i, tutti) => {
    const thumb = v.yt ? `https://i.ytimg.com/vi/${v.yt}/hqdefault.jpg` : (v.file && a.video_poster) || a.image || a.thumb
    if (!thumb) return null
    return {
      title: testoXml(tutti.length > 1 ? `${a.title} (video ${i + 1})` : a.title),
      thumbnail_loc: xmlSicuro(thumb),
      description: testoXml(desc),
      ...(v.file ? { content_loc: xmlSicuro(v.file) } : { player_loc: xmlSicuro(v.embed) }),
      publication_date: new Date(a.date!).toISOString(),
      family_friendly: 'yes' as const,
    }
  }).filter((v): v is NonNullable<typeof v> => !!v)
  return videos.length ? { videos } : {}
}

const testoXml = (t: string) => t.replace(/[<>&'"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]!))

// Next scrive <image:loc> così com'è: una "&" nuda (img.php?u=...&w=480) rendeva
// illeggibile l'intera sitemap per Google, "Errore analisi" con 0 pagine (27.10.2026).
function xmlSicuro(u: string): string {
  return u.replace(/&(?!(amp|lt|gt|quot|apos|#\d+);)/g, '&amp;').replace(/</g, '%3C').replace(/>/g, '%3E')
}
