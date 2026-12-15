import Link from '@/components/Link'
import { conZoom, fotoPosto, posizioneAutomatica, posManuale } from '@/lib/foto-card'
import { Fragment } from 'react'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { tutteCategorie, categoriaBySlug, rubricheSorelle, leggiDi, diAutore, articoloBySlug, traduzioniDi, type Articolo } from '@/lib/content'
import { schermoRubrica } from '@/lib/impostazioni'
import { FullscreenHero } from '@/components/HomeLocale'
import { larghezzaFotoPiccola, stileFotoNonIngrandita } from '@/lib/foto-focus'
import { LETTERE, EMAIL_LETTERE } from '@/lib/i18n'
import BannerSlot from '@/components/BannerSlot'
import { imgProps } from '@/lib/img'
import { schemaRaccolta, ldJson } from '@/lib/schema'
import PaginaTurismo, { TURISMO } from '@/components/rubrica/PaginaTurismo'
import RistorantiVicini from '@/components/rubrica/RistorantiVicini'
import { GASTRONOMIA } from '@/components/rubrica/testi'
import CaroselloLocandine from '@/components/CaroselloLocandine'
import { locandineCarosello, tuttiEventi } from '@/lib/eventi'
import AgendaEventi from '@/components/rubrica/AgendaEventi'
import { IN_APERTURA, IN_GRIGLIA, PRIMA_PAGINA, articoliRubrica, numeroPagine, hrefPagina } from '@/lib/rubrica-pagine'
import ElencoMosaico from '@/components/rubrica/ElencoMosaico'
import BadgeMediaPartner, { CORNICE_MEDIA_PARTNER } from '@/components/rubrica/BadgeMediaPartner'
import { articoloMediaPartner } from '@/lib/box-auto'
import PaginazioneRubrica from '@/components/rubrica/PaginazioneRubrica'
import AppuntamentiRubrica from '@/components/rubrica/AppuntamentiRubrica'
import { appuntamentiRubrica } from '@/lib/appuntamenti'
import { SITO, CODA_TITOLO, lettereDi, descrizioneDi, nomeRubrica, HOME_LINGUA, LINGUA_LD } from '@/components/rubrica/testi'
import RichiamoArtisti from '@/components/artisti/RichiamoArtisti'
import type { Lang } from '@/lib/i18n'

// Rubriche con il richiamo alle pagine /artisti, con la lingua del riquadro
const RUBRICHE_ARTISTI: Record<string, Lang> = {
  musica: 'it', eventi: 'it', musik: 'de', veranstaltungen: 'de', musique: 'fr', evenements: 'fr', music: 'en', events: 'en',
}

export function generateStaticParams() {
  return tutteCategorie().map(c => ({ slug: c.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const cat = categoriaBySlug(slug)
  if (!cat) return { title: 'Rubrica', alternates: { canonical: `${SITO}/rubrica/${slug}` } }

  const nome = nomeRubrica(cat.name, slug)
  const lang = cat.lang
  const sorelle = rubricheSorelle(slug)
  // Con piu' pagine la prima dichiara la seconda come "successiva" (nessuna "precedente").
  const successiva = numeroPagine(slug) > 1 ? `${SITO}${hrefPagina(slug, 2)}` : null

  return {
    title: CODA_TITOLO[lang](nome),
    description: descrizioneDi(slug, lang, nome),
    alternates: {
      canonical: `${SITO}/rubrica/${slug}`,
      // Solo se la rubrica e' in tabella: un hreflang che accoppia rubriche
      // sbagliate fa piu' danno che non averlo.
      ...(sorelle
        ? {
            languages: {
              it: `${SITO}/rubrica/${sorelle.it}`,
              de: `${SITO}/rubrica/${sorelle.de}`,
              fr: `${SITO}/rubrica/${sorelle.fr}`,
              en: `${SITO}/rubrica/${sorelle.en}`,
              'x-default': `${SITO}/rubrica/${sorelle.it}`,
            },
          }
        : {}),
    },
    ...(successiva ? { pagination: { next: successiva } } : {}),
    openGraph: {
      title: CODA_TITOLO[lang](nome),
      description: descrizioneDi(slug, lang, nome),
      url: `${SITO}/rubrica/${slug}`,
      type: 'website',
      siteName: 'tuttoItalia.ch',
      ...(() => { const f = articoliRubrica(slug).find(a => a.image || a.thumb); return f ? { images: [f.image || f.thumb!] } : {} })(),
    },
  }
}

const ULTIME: Record<string, string> = {
  it: 'Ultime notizie', de: 'Neuesten Nachrichten', fr: 'Dernières nouvelles', en: 'Latest news',
}

// Sotto l'apertura, nella colonna di sinistra: notizie con miniatura che riempiono lo spazio accanto
// alla colonna di destra (agenda, banner), che e' piu' alta della sola notizia d'apertura.
function NotizieSottoApertura({ articoli }: { articoli: Articolo[] }) {
  if (!articoli.length) return null
  return (
    <ul className="mt-8 grid gap-x-8 sm:grid-cols-2 border-t border-line">
      {articoli.map(a => {
        const img = fotoPosto(a, 'rubrica')
        return (
          <li key={a.id} className="border-b border-line py-4">
            <Link href={`/news/${a.slug}`} className="flex gap-4 group">
              {img && (
                // riquadro che taglia lo zoom della foto: senza, le foto ingrandite uscivano dai bordi (Cirano, 8.12.2026)
                <span className="block w-[120px] h-[80px] flex-none overflow-hidden rounded">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img {...imgProps(img, '140px', [160, 280, 320])} alt="" loading="lazy" className="w-full h-full object-cover"
                    style={conZoom(a, 'rubrica', stileFotoNonIngrandita(img === a.image ? a.focus_image : a.focus_thumb, { objectPosition: a.rubrica_pos || posizioneAutomatica(a, img, 1.5) }, 240), undefined, img)} />
                </span>
              )}
              <span className="min-w-0">
                <span className="mt-1 block font-cooper font-semibold text-ink text-[17px] leading-[22px] line-clamp-3 group-hover:text-primary transition-colors">{a.title}</span>
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

// Notizie senza foto: mai in apertura ne' nella griglia (lasciavano un buco bianco).
// Vanno a destra, sotto il banner, in un elenco di titoli cliccabili.
const ALTRE: Record<string, string> = { it: 'Altre notizie', de: 'Weitere Nachrichten', fr: 'Autres nouvelles', en: 'More news' }
const haFoto = (a: Articolo) => !!(a.image || a.thumb)
// Etichetta del riquadro A tutto schermo, come «In evidenza» dei video in home
const IN_EVIDENZA: Record<string, string> = { it: 'In evidenza', de: 'Im Fokus', fr: 'À la une', en: 'Featured' }

function NotizieSenzaFoto({ articoli, lang }: { articoli: Articolo[]; lang: string }) {
  if (!articoli.length) return null
  return (
    <div className="mt-8">
      <div className="border-t-[1.5px] border-black pt-3 mb-1">
        <h2 className="font-cooper font-bold text-[17px] leading-[22px] text-ink">{ALTRE[lang] || ALTRE.it}</h2>
      </div>
      <ul className="divide-y divide-line">
        {articoli.map(a => (
          <li key={a.id} className="py-3">
            <Link href={`/news/${a.slug}`} className="block group">
              <span className="font-cooper font-semibold text-ink text-[17px] leading-[22px] group-hover:text-primary transition-colors">{a.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}


// Notizia di apertura: colonna sinistra in alto, accanto al banner della rubrica. Il taglio ha un punto suo
// nel gestionale («Apertura della rubrica», foto_meta.posti.rubrica_ap, 04.11.2026), se no quello di «Rubrica».
function Apertura({ a }: { a: Articolo }) {
  const img = fotoPosto(a, 'rubrica_ap') // foto sua se scelta nel gestionale, se no quella di «Rubrica»
  // Foto arrivata piccola (le lettere dei lettori): mai ingrandita oltre la sua larghezza
  // reale. Sta accanto al testo invece di occupare tutta la colonna.
  const piccola = img ? larghezzaFotoPiccola(img === a.image ? a.focus_image : a.focus_thumb) : null
  const testo = (
    <>
      <div className="flex items-center gap-1.5 flex-wrap">
        {articoloMediaPartner(a) && <BadgeMediaPartner className="mr-1" />}
        {/* niente nome della rubrica sulle notizie: è già nel titolo della pagina (Cirano, 23.10.2026) */}
        {a.author && <span className="meta-text">{diAutore(a)} {a.author.replace(/\s*\([^)]*\)\s*$/, '')}</span>}
      </div>
      <Link href={`/news/${a.slug}`} className="block group">
        <h3 className="font-cooper font-bold text-ink text-[24px] leading-7 sm:text-[32px] sm:leading-[38px] mt-2 mb-2 group-hover:text-primary transition-colors">{a.title}</h3>
        {a.subtitle && <p className="font-sans text-[16px] leading-[24px] text-corpo line-clamp-3 mb-2">{a.subtitle}</p>}
      </Link>
      <Link href={`/news/${a.slug}`} className="leggi">{leggiDi(a)}</Link>
    </>
  )
  if (img && piccola) {
    return (
      <div className="sm:flex sm:gap-6 sm:items-start">
        <Link href={`/news/${a.slug}`} className="block zoom-foto shrink-0 max-w-full" style={{ width: piccola }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img {...imgProps(img, `${piccola}px`, [piccola])} alt={a.title} loading="eager" fetchPriority="high" className="w-full h-auto block" />
        </Link>
        <div className="mt-3 sm:mt-0 min-w-0">{testo}</div>
      </div>
    )
  }
  return (
    <div>
      <Link href={`/news/${a.slug}`} className="block zoom-foto">
        {img && (
          // eslint-disable-next-line @next/next/no-img-element
          <img {...imgProps(img, '(min-width: 1024px) 900px, 100vw', [480, 640, 960, 1200, 1600])} alt={a.title} loading="eager" fetchPriority="high" className="w-full aspect-[16/9] object-cover" style={conZoom(a, 'rubrica_ap', { objectPosition: posManuale(a, 'rubrica_ap') || a.rubrica_pos || posizioneAutomatica(a, img, 16 / 9) }, undefined, img)} />
        )}
      </Link>
      <div className="mt-3">{testo}</div>
    </div>
  )
}


// Card della griglia (2-3 colonne): foto bassa, categoria, titolo, «Leggi l'articolo». Niente sottotitolo ne' data.
function CardCompatta({ a }: { a: Articolo }) {
  // foto grande originale (Cirano, 20.10.2026: niente copertine piccole sgranate); il gestionale sceglie il taglio sulla stessa foto
  const img = fotoPosto(a, 'rubrica')
  const mp = articoloMediaPartner(a)  // notizia su un evento Official Media Partner: cornice gialla ed etichetta
  return (
    <div className={mp ? `flex flex-col p-3 ${CORNICE_MEDIA_PARTNER}` : 'flex flex-col'}>
      <Link href={`/news/${a.slug}`} className="block zoom-foto">
        {img && (
          // eslint-disable-next-line @next/next/no-img-element
          <img {...imgProps(img, '(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw', [320, 480, 640, 960, 1200])} alt={a.title} loading="lazy" className="w-full aspect-[16/10] object-cover" style={conZoom(a, 'rubrica', stileFotoNonIngrandita(img === a.image ? a.focus_image : a.focus_thumb, { objectPosition: a.rubrica_pos || posizioneAutomatica(a, img, 16 / 10) }), undefined, img)} />
        )}
      </Link>
      {mp && <div className="mt-2.5 flex items-center gap-2 flex-wrap"><BadgeMediaPartner /></div>}
      <Link href={`/news/${a.slug}`} className={`block group ${mp ? 'mt-1' : 'mt-2.5'}`}>
        <h3 className="font-cooper font-semibold text-ink text-[18px] leading-[23px] line-clamp-3 group-hover:text-primary transition-colors">{a.title}</h3>
      </Link>
      <Link href={`/news/${a.slug}`} className="leggi mt-2 self-start">{leggiDi(a)}</Link>
    </div>
  )
}

export default async function RubricaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const cat = categoriaBySlug(slug)
  if (!cat) notFound()
  // Solo gli articoli nella lingua della rubrica: una pagina rubrica non mostra mai versioni di
  // altre lingue (difesa anche per slug rubrica non standard).
  const arts = articoliRubrica(slug)
  const lang = cat.lang
  const nome = nomeRubrica(cat.name, slug)
  // Impaginazione compatta: la piu' recente grande, poi una griglia di card, poi
  // (dopo il banner) un elenco a due colonne con miniatura e titolo.
  // Apertura e griglia solo con notizie che hanno la foto; quelle senza foto che sarebbero
  // finite li' vanno nell'elenco a destra. Si rimescola solo dentro la pagina 1: la
  // paginazione (pagina 2, 3...) non cambia.
  // A tutto schermo (Regia del sito > Rubriche, 03.11.2026): scelta sulla rubrica italiana, qui la
  // versione nella lingua della pagina. Esce dopo le prime notizie e non si ripete piu' sotto.
  const sc = schermoRubrica(rubricheSorelle(slug)?.it || slug)
  const scSlug = sc ? (lang === 'it' ? sc.slug : traduzioniDi(sc.slug)?.[lang]) : undefined
  const scArt = scSlug ? articoloBySlug(scSlug) : undefined
  const aSchermo = scArt && scArt.lang === lang && !scArt.scaduto && haFoto(scArt) ? scArt : undefined
  const primi = arts.filter(a => a.id !== aSchermo?.id).slice(0, PRIMA_PAGINA)
  const conFoto = primi.filter(haFoto)
  const apertura = conFoto[0]
  // Rubrica Eventi: a destra c'e' anche l'agenda, la colonna e' molto piu' alta: piu' notizie sotto l'apertura
  const conAgenda = /^(eventi|events?|veranstaltungen|evenements|événements)$/i.test(slug)
  const sottoApertura = conFoto.slice(IN_APERTURA, IN_APERTURA + (conAgenda ? 6 : 2))
  // Rubrica Eventi: la colonna di destra (agenda, eventi, banner) e' piu' alta dei titoli: sotto, due notizie grandi riempiono il vuoto
  const grandiSotto = conAgenda ? conFoto.slice(IN_APERTURA + sottoApertura.length, IN_APERTURA + sottoApertura.length + 2) : []
  const inizioGriglia = IN_APERTURA + sottoApertura.length + grandiSotto.length
  const griglia = conFoto.slice(inizioGriglia, inizioGriglia + IN_GRIGLIA)
  const ultimaInAlto = griglia[griglia.length - 1] || apertura
  const senzaFoto = primi.filter(a => !haFoto(a) && (!ultimaInAlto || (a.date || '') >= (ultimaInAlto.date || ''))).slice(0, 8)
  const inAlto = new Set([apertura, ...sottoApertura, ...grandiSotto, ...griglia, ...senzaFoto].filter(Boolean).map(a => a!.id))
  const resto = primi.filter(a => !inAlto.has(a.id))
  // Solo nella rubrica Eventi (nelle quattro lingue): locandine degli eventi media partner
  const locandine = ['eventi', 'veranstaltungen', 'evenements', 'events'].includes(slug) ? locandineCarosello() : []
  const ld = schemaRaccolta({
    nome: nome, descrizione: descrizioneDi(slug, lang, nome), url: `${SITO}/rubrica/${slug}`, articoli: arts,
    lingua: LINGUA_LD[lang],
    percorso: [{ nome: 'tuttoItalia.ch', url: `${SITO}${HOME_LINGUA[lang]}` }, { nome: nome, url: `${SITO}/rubrica/${slug}` }],
  })

  // Rubrica Turismo (quattro lingue): pagina sua, con foto grandi e atlante dell'Italia
  if (TURISMO.includes(slug) && arts.length > 0) {
    return (
      <div>
        <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(ld)} />
        <PaginaTurismo slug={slug} nome={nome} lang={lang} articoli={arts} etichettaSchermo={IN_EVIDENZA[lang] || IN_EVIDENZA.it}
          schermo={aSchermo && { a: aSchermo, posTitolo: typeof sc?.tx === 'number' && typeof sc?.ty === 'number' ? { x: sc.tx, y: sc.ty } : undefined }} />
        <PaginazioneRubrica slug={slug} corrente={1} totale={numeroPagine(slug)} lang={lang} />
      </div>
    )
  }

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(ld)} />
      <div className="container-tt">
        {/* Testata su una riga (22.10.2026): nome della rubrica con filetto rosso, accanto
            "Ultime notizie", a destra il link agli eventi; una sola riga nera sotto.
            Prima erano due titoli (rubrica, poi "Ultime notizie") con ~75px di spazio in piu'. */}
        <div className="mt-3.5 pb-3 border-b-[1.5px] border-black flex flex-col sm:flex-row sm:items-end sm:justify-between gap-x-5 gap-y-2.5">
          <div className="flex items-baseline gap-3.5 flex-wrap min-w-0">
            <h1 className="relative pt-3 font-cooper font-bold text-ink text-[28px] sm:text-[34px] leading-none tracking-[-0.02em] before:content-[''] before:absolute before:left-0 before:top-0 before:w-7 before:h-[3px] before:rounded-sm before:bg-primary">{nome}</h1>
            <span aria-hidden="true" className="w-px h-[18px] bg-line self-center translate-y-[5px]" />
            <h2 className="font-cooper font-bold text-[12.5px] tracking-[.14em] uppercase text-corpo">{ULTIME[lang]}</h2>
          </div>
          {/* link «Prossimi eventi italiani in Svizzera» tolto (Cirano, 23.10.2026) */}
        </div>
        {/* Lettere dei lettori: in cima, cos'e' la rubrica e come scriverci */}
        {lettereDi(slug) && (
          <div className="mt-5 rounded-md border border-line bg-card px-5 py-4 font-sans text-[16px] leading-[24px] text-ink">
            <p>{LETTERE[lang].intro}</p>
            <p className="mt-2">
              {LETTERE[lang].scrivi}{' '}
              <a href={`mailto:${EMAIL_LETTERE}`} className="font-semibold text-primary underline underline-offset-2">{EMAIL_LETTERE}</a>.
            </p>
          </div>
        )}

        {arts.length === 0 ? (
          <p className="text-adlabel font-sans py-10">Nessun articolo in questa rubrica.</p>
        ) : (
          <>
            {/* In alto: notizia di apertura a sinistra, banner della rubrica (piu' piccolo) a destra */}
            <div className="grid lg:grid-cols-[minmax(0,1fr)_340px] gap-x-[37px] gap-y-8 mt-6">
              {apertura && (
                <div className="min-w-0">
                  <Apertura a={apertura} />
                  <NotizieSottoApertura articoli={sottoApertura} />
                  {grandiSotto.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-[29px] gap-y-9 mt-9">
                      {grandiSotto.map(a => <CardCompatta key={a.id} a={a} />)}
                    </div>
                  )}
                </div>
              )}
              <aside className="lg:pt-0">
                {/* Agenda della rubrica sopra il banner: solo se ci sono appuntamenti in arrivo (gestionale: Menu & Home sito > Appuntamenti) */}
                <AppuntamentiRubrica appuntamenti={appuntamentiRubrica(slug, lang)} lang={lang} />
                {/* Rubrica Gastronomia: 3 ristoranti e 3 pizzerie della citta del lettore, con il link alla guida */}
                {GASTRONOMIA.includes(slug) && <RistorantiVicini lang={lang} slug={slug} />}
                {/* Rubrica Eventi: calendario + prossimi 5 eventi Media Partner, sopra il banner */}
                {/^(eventi|events?|veranstaltungen|evenements|événements)$/i.test(slug) && (
                  <AgendaEventi lang={lang} eventi={tuttiEventi().filter(e => e.country === 'Svizzera' || !e.country).map(e => ({ id: e.id, slug: e.slug, title: e.title, date: e.date, city: e.city, venue: e.venue, image: e.image, mediaPartner: e.mediaPartner }))} />
                )}
                {/* fascia grigia attorno al banner, visibile anche sopra e sotto (Cirano, 06.11.2026) */}
                <div className="[&_.ad-fondo]:py-6 sm:[&_.ad-fondo]:px-6 sm:[&_.ad-fondo]:py-8">
                  <BannerSlot slot={`rubrica-top`} variant="sidebar" lang={lang} label="bottom" />
                </div>
                <NotizieSenzaFoto articoli={senzaFoto} lang={lang} />
              </aside>
            </div>
          </>
        )}
      </div>

      {/* ===== Rubriche Musica ed Eventi (quattro lingue): richiamo alle pagine /artisti ===== */}
      {Object.hasOwn(RUBRICHE_ARTISTI, slug) && <RichiamoArtisti lang={RUBRICHE_ARTISTI[slug]} />}

      {/* ===== A tutto schermo: la notizia scelta nella Regia, a tutta larghezza come in home ===== */}
      {aSchermo && <div className="mt-10"><FullscreenHero a={aSchermo} label={IN_EVIDENZA[lang] || IN_EVIDENZA.it} lang={lang} riquadro posTitolo={typeof sc?.tx === 'number' && typeof sc?.ty === 'number' ? { x: sc.tx, y: sc.ty } : undefined} /></div>}
      {griglia.length > 0 && (
        <div className="container-tt">
          {/* grid-cols-1 anche sul telefono: senza, la colonna unica e' "auto" e il
              carosello delle locandine la allarga fino alla somma di tutte le locandine,
              cosi' l'intera pagina diventa larga ~1700px e il telefono la rimpicciolisce. */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-[29px] gap-y-9 mt-9 sm:grid-flow-dense">
            {griglia.map((a, i) => (
              <Fragment key={a.id}>
                <CardCompatta a={a} />
                {/* Rubrica Eventi: dopo la prima riga, il carosello delle locandine degli eventi media partner */}
                {i === 2 && locandine.length > 0 && (
                  <div className="col-span-full min-w-0"><CaroselloLocandine lang={lang} locandine={locandine} /></div>
                )}
              </Fragment>
            ))}
          </div>
        </div>
      )}

      {/* ===== Banner a metà lista (blocco grigio pieno come il sito storico) ===== */}
      {arts.length > 7 && (
        <div className="bg-[rgb(var(--adfill))] py-12 my-10">
          <div className="container-tt">
            <BannerSlot slot={`rubrica-mid`} variant="square" lang={lang} label="top" mezzaAltezza />
          </div>
        </div>
      )}

      {/* Elenco a due colonne con il mosaico di banner (lo stesso componente delle pagine successive) */}
      <ElencoMosaico articoli={resto} lang={lang} />

      {/* Altre notizie piu' vecchie: pagina 2, 3... (solo se la rubrica ne ha) */}
      <PaginazioneRubrica slug={slug} corrente={1} totale={numeroPagine(slug)} lang={lang} />
    </div>
  )
}
