import Link from '@/components/Link'
import BannerSlot from '@/components/BannerSlot'
import TurismoGuida from '@/components/TurismoGuida'
import { FullscreenHero } from '@/components/HomeLocale'
import AppuntamentiRubrica from '@/components/rubrica/AppuntamentiRubrica'
import { appuntamentiRubrica } from '@/lib/appuntamenti'
import { articoloBySlug, traduzioniDi, type Articolo, type Lang } from '@/lib/content'
import { fotoPosto, posManuale, posizioneAutomatica } from '@/lib/foto-card'
import { imgProps, sizesCover } from '@/lib/img'
import { LUOGHI, TESTI_TURISMO, guidaTurismo, nomeLuogo, regioneNome } from '@/lib/turismo-guida'
import st from '@/components/turismo.module.css'

// Rubrica Turismo nelle quattro lingue (Cirano, 15.12.2026): in alto la proposta C (tre notizie con foto
// grandi e i luoghi da scoprire), poi l'atlante della proposta B, sotto le altre notizie.
export const TURISMO = ['turismo', 'tourismus', 'tourisme', 'tourism']

const LARGHEZZE = [480, 640, 960, 1200, 1600]
const DUE_ANNI = 2 * 365 * 864e5

function Foto({ a, ratio, px, alt, subito }: { a: Articolo; ratio: number; px: number; alt: string; subito?: boolean }) {
  const img = fotoPosto(a, 'card')
  if (!img) return null
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img {...imgProps(img, sizesCover(null, ratio, [['(min-width: 900px)', px, 'px'], [null, 100, 'vw']]), LARGHEZZE)} alt={alt}
      loading={subito ? 'eager' : 'lazy'} fetchPriority={subito ? 'high' : undefined}
      style={{ objectPosition: posManuale(a, 'card') || posizioneAutomatica(a, img, ratio) }} />
  )
}

export default function PaginaTurismo({ slug, nome, lang, articoli, schermo, etichettaSchermo }: {
  slug: string; nome: string; lang: Lang; articoli: Articolo[]
  schermo?: { a: Articolo; posTitolo?: { x: number; y: number } }; etichettaSchermo: string
}) {
  const t = TESTI_TURISMO[lang]
  const luoghi = LUOGHI.flatMap(l => {
    const s = lang === 'it' ? l.slug : traduzioniDi(l.slug)?.[lang]
    const a = s ? articoloBySlug(s) : undefined
    return a && a.lang === lang ? [{ a, nome: nomeLuogo(l, lang), regione: regioneNome(l.regione, lang) }] : []
  })
  const inLuoghi = new Set(luoghi.map(l => l.a.id))
  const notizie = articoli.filter(a => a.id !== schermo?.a.id && !inLuoghi.has(a.id) && (a.thumb || a.image))
  const primoPiano = notizie.slice(0, 3)
  // solo notizie degli ultimi due anni: prima in fondo uscivano ancora quelle del 2020
  const recenti = notizie.slice(3).filter(a => a.date && Date.now() - new Date(a.date).getTime() < DUE_ANNI).slice(0, 10)
  const altre = recenti.slice(0, recenti.length - (recenti.length % 2)) // due colonne sempre piene

  return (
    <>
      <div className="container-tt">
        <h1 className="mt-8 font-cooper font-bold text-ink text-[clamp(54px,7vw,96px)] leading-[.9] tracking-[-0.04em]">{nome}</h1>
        <section className="mt-8">
          <h2 className={st.titoloSezione}>{t.primoPiano}</h2>
          <div className={st.storie}>
            {primoPiano.map((a, i) => (
              <Link key={a.id} href={`/news/${a.slug}`} className={st.storia}>
                <Foto a={a} ratio={i ? 0.74 : 1} px={i ? 370 : 500} alt="" subito={i === 0} />
                <div><h3>{a.title}</h3>{i === 0 && a.subtitle && <p>{a.subtitle}</p>}</div>
              </Link>
            ))}
          </div>
        </section>
        {luoghi.length > 0 && (
          <section className="mt-16">
            <h2 className={st.titoloSezione}>{t.luoghi}</h2>
            <div className={st.luoghi}>
              {luoghi.map(l => (
                <Link key={l.a.id} href={`/news/${l.a.slug}`} className={st.luogo}>
                  <Foto a={l.a} ratio={0.7} px={245} alt="" />
                  <div><h3>{l.nome}</h3><span>{l.regione}</span></div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      <TurismoGuida guida={guidaTurismo(lang)} testi={t} />

      {schermo && <div className="mt-16"><FullscreenHero a={schermo.a} label={etichettaSchermo} lang={lang} riquadro posTitolo={schermo.posTitolo} /></div>}

      <div className="container-tt mt-16 grid lg:grid-cols-[minmax(0,1fr)_340px] gap-x-[60px] gap-y-10">
        {altre.length > 0 && (
          <section className="min-w-0">
            <h2 className={st.titoloSezione}>{t.altre}</h2>
            <div className="grid sm:grid-cols-2 gap-x-10">
              {altre.map(a => (
                <Link key={a.id} href={`/news/${a.slug}`} className={st.riga}>
                  <h3>{a.title}</h3>
                  <span><Foto a={a} ratio={4 / 3} px={112} alt="" /></span>
                </Link>
              ))}
            </div>
          </section>
        )}
        <aside>
          <AppuntamentiRubrica appuntamenti={appuntamentiRubrica(slug, lang)} lang={lang} />
          <div className="[&_.ad-fondo]:py-6 sm:[&_.ad-fondo]:px-6 sm:[&_.ad-fondo]:py-8">
            <BannerSlot slot="rubrica-top" variant="sidebar" lang={lang} label="bottom" />
          </div>
        </aside>
      </div>

      <div className="bg-[rgb(var(--adfill))] py-12 mt-14">
        <div className="container-tt">
          <BannerSlot slot="rubrica-mid" variant="square" lang={lang} label="top" mezzaAltezza />
        </div>
      </div>
    </>
  )
}
