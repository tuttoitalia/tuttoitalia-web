// Carosello «Laura Pausini su Tuttoitalia» in fondo agli articoli che parlano di un artista:
// gli altri articoli sullo stesso artista nella stessa lingua, prima i servizi fotografici
// (articoli con la galleria), poi le altre notizie, sempre dai piu' recenti.
// L'artista e' il soggetto ricavato dai tag (soggettoArticolo, come per i tag artista+citta'):
// un articolo senza soggetto non ha carosello.
import { articoliByLang, type Articolo } from './content'
import { soggettoArticolo, parlaDi } from './tag-artista'

export type StoriaArtista = {
  slug: string
  title: string
  date: string | null
  cover: string
  /** foto della galleria dell'articolo (0 se non ne ha) */
  foto: number
}

const MIN_STORIE = 3
const MIN_FOTO_GALLERIA = 3

export function storieArtista(a: Articolo, max = 12): { nome: string; storie: StoriaArtista[] } | null {
  const nome = soggettoArticolo(a.title, a.tags || [])
  if (!nome) return null
  const oggi = new Date().toISOString().slice(0, 10)
  const storie: StoriaArtista[] = []
  for (const x of articoliByLang(a.lang)) {
    if (x.slug === a.slug || !x.title) continue
    if (x.scaduto) continue // scaduta («Rilevante fino al» passato): resta nella rubrica, non nel carosello (06.11.2026)
    if (x.date && x.date.slice(0, 10) > oggi) continue
    const galleria = (x.gallery || []).filter(u => typeof u === 'string' && u)
    const cover = x.thumb || x.image || galleria[0]
    if (!cover || !parlaDi(x, nome)) continue
    storie.push({ slug: x.slug, title: x.title, date: x.date, cover, foto: galleria.length })
  }
  if (storie.length < MIN_STORIE) return null
  const piuRecente = (p: StoriaArtista, q: StoriaArtista) => (q.date || '').localeCompare(p.date || '')
  const conFoto = storie.filter(s => s.foto >= MIN_FOTO_GALLERIA).sort(piuRecente)
  const altre = storie.filter(s => s.foto < MIN_FOTO_GALLERIA).sort(piuRecente)
  return { nome, storie: [...conFoto, ...altre].slice(0, max) }
}
