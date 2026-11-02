import Link from '@/components/Link'
import { fotoPosto, posizioneAutomatica } from '@/lib/foto-card'
import { Fragment } from 'react'
import type { Articolo, Lang } from '@/lib/content'
import { leggiDi } from '@/lib/i18n'
import { imgProps } from '@/lib/img'
import BannerSlot from '@/components/BannerSlot'
import BadgeMediaPartner, { CORNICE_MEDIA_PARTNER } from '@/components/rubrica/BadgeMediaPartner'
import { articoloMediaPartner } from '@/lib/box-auto'

// Elenco a due colonne (miniatura, titolo, "Leggi l'articolo") con il mosaico di banner,
// condiviso dalla pagina 1 della rubrica e da tutte le pagine successive.
//
// Il mosaico dipende SOLO dall'elenco che gli si passa: ogni pagina da 60 righe mostra tutti e
// quattro i banner, l'ultima pagina (piu' corta) solo quelli che ci stanno accanto alle notizie.
// Posizione di riga e di colonna sono assolute nella griglia di quell'elenco, non dell'intera
// rubrica: per questo valgono uguali alla pagina 1, alla 2, alla 7.
//
// I banner stanno alternati a sinistra e a destra e distanziati di una decina di righe (circa
// uno schermo di scorrimento fra uno e l'altro), cosi' accompagnano la lettura senza invaderla.
// Si aggiungono solo se la lista e' abbastanza lunga da riempire le colonne accanto:
//  - dopo   = dopo quale notizia stanno nell'ordine del DOM (sul telefono, a colonna sola);
//  - min    = quante righe deve avere l'elenco perche' il banner compaia;
//  - pos    = cella nella griglia da md in su (colonna e riga di partenza, cinque righe);
//             grid-flow-dense fa scorrere le notizie nella colonna accanto;
//  - soloDesktop = sul telefono ne basta uno ogni quattordici notizie;
//  - distinto = spazio in fondo alla pagina: chiede il banner solo quando e' vicino allo schermo
//             e non ripete una campagna gia' mostrata in un altro spazio della pagina.
// Le classi sono scritte per intero: Tailwind non genera quelle costruite a pezzi.
const MOSAICO = [
  { dopo: 7, min: 18, slot: 'rubrica-elenco', pos: 'md:col-start-2 md:row-start-5 md:row-span-5', soloDesktop: false, distinto: false },
  { dopo: 20, min: 28, slot: 'rubrica-elenco-2', pos: 'md:col-start-1 md:row-start-[14] md:row-span-5', soloDesktop: false, distinto: true },
  { dopo: 35, min: 44, slot: 'rubrica-elenco-3', pos: 'md:col-start-2 md:row-start-[24] md:row-span-5', soloDesktop: true, distinto: true },
  { dopo: 50, min: 58, slot: 'rubrica-elenco-4', pos: 'md:col-start-1 md:row-start-[34] md:row-span-5', soloDesktop: true, distinto: true },
]

// Riga dell'elenco (2 colonne): miniatura a sinistra, titolo e "Leggi l'articolo" a destra (niente data).
function RigaElenco({ a }: { a: Articolo }) {
  // foto grande originale (Cirano, 20.10.2026: niente copertine piccole sgranate); il gestionale sceglie il taglio sulla stessa foto
  const img = fotoPosto(a, 'rubrica')
  // Notizie su eventi di cui tuttoItalia e' Official Media Partner: riga in evidenza, con la foto
  // grande il doppio (240 x 160 contro 120 x 80), titolo piu' grande, cornice gialla arrotondata e
  // l'etichetta. Sotto i 1280 px la colonna e' stretta: foto sopra e testo sotto invece che affiancati.
  if (articoloMediaPartner(a)) {
    return (
      <Link href={`/news/${a.slug}`} className={`group my-4 flex flex-col gap-3 p-3 sm:p-4 xl:flex-row xl:items-start xl:gap-4 ${CORNICE_MEDIA_PARTNER}`}>
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img {...imgProps(img, '(min-width: 1280px) 240px, 300px', [320, 480, 640])} alt="" loading="lazy" className="aspect-[3/2] w-full max-w-[300px] shrink-0 rounded-lg object-cover xl:w-[240px]" style={{ objectPosition: a.rubrica_pos || posizioneAutomatica(a, img, 3 / 2) }} />
        ) : <span className="aspect-[3/2] w-full max-w-[300px] shrink-0 rounded-lg bg-line xl:w-[240px]" />}
        <span className="min-w-0">
          <BadgeMediaPartner className="mb-2" />
          <span className="block font-cooper text-[20px] font-bold leading-[25px] text-ink line-clamp-4 transition-colors group-hover:text-primary sm:text-[22px] sm:leading-[28px]">{a.title}</span>
          <span className="leggi mt-2 inline-block group-hover:text-primary">{leggiDi(a)}</span>
        </span>
      </Link>
    )
  }
  return (
    <Link href={`/news/${a.slug}`} className="group flex gap-4 items-start py-4 border-b border-line">
      {img ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img {...imgProps(img, '120px', [240])} alt="" loading="lazy" className="w-[104px] h-[70px] sm:w-[120px] sm:h-[80px] object-cover shrink-0 rounded-sm" style={{ objectPosition: a.rubrica_pos || posizioneAutomatica(a, img, 3 / 2) }} />
      ) : <span className="w-[104px] h-[70px] sm:w-[120px] sm:h-[80px] shrink-0 rounded-sm bg-line" />}
      <span className="min-w-0">
        <span className="block font-cooper font-semibold text-ink text-[16px] leading-[21px] line-clamp-3 group-hover:text-primary transition-colors">{a.title}</span>
        {/* tutta la riga e' gia' un link: il "Leggi l'articolo" e' solo testo dentro il link (niente <a> annidati) */}
        <span className="leggi mt-1.5 inline-block group-hover:text-primary">{leggiDi(a)}</span>
      </span>
    </Link>
  )
}

export default function ElencoMosaico({ articoli, lang }: { articoli: Articolo[]; lang: Lang }) {
  if (articoli.length === 0) return null
  return (
    <div className="container-tt mb-14 grid md:grid-cols-2 gap-x-[29px] md:grid-flow-dense">
      {articoli.map((a, i) => (
        <Fragment key={a.id}>
          <RigaElenco a={a} />
          {MOSAICO.filter(b => b.dopo === i && articoli.length >= b.min).map(b => (
            <div key={b.slot} className={['py-4', b.pos, b.soloDesktop && 'hidden md:block'].filter(Boolean).join(' ')}>
              <BannerSlot slot={b.slot} variant="sidebar" lang={lang} label="bottom" lazy={b.distinto} unico={b.distinto} />
            </div>
          ))}
        </Fragment>
      ))}
    </div>
  )
}
