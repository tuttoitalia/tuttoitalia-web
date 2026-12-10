'use client'
// Nella pagina di iscrizione: i tre locali della guida più vicini, con foto, e sotto il riquadro
// tratteggiato con il nome del ristorante (proposta 2 scelta da Cirano il 10.12.2026: «anch'io voglio essere là sopra»).
import { ELENCHI, CITTA, type Locale as LocaleGuida } from '@/lib/guida-citta'
import type { Lingua } from './IscrizioneGuida'

const T: Record<Lingua, { titolo: string; posto: string; gratis: string }> = {
  it: { titolo: 'Già nella guida, vicino a voi', posto: 'Il vostro posto è qui', gratis: 'Inserimento gratuito: completate la scheda qui sotto.' },
  de: { titolo: 'Bereits im Führer, in Ihrer Nähe', posto: 'Ihr Platz ist hier', gratis: 'Kostenloser Eintrag: Ergänzen Sie unten Ihr Profil.' },
  fr: { titolo: 'Déjà dans le guide, près de chez vous', posto: 'Votre place est ici', gratis: 'Inscription gratuite : complétez votre fiche ci-dessous.' },
  en: { titolo: 'Already in the guide, near you', posto: 'Your place is here', gratis: 'Free listing: complete your profile below.' },
}

const ROSSO = '#CE2B37', ORO = '#8a6a1f'

function km(a: [number, number], b: [number, number]) {
  const r = Math.PI / 180, dLat = (b[0] - a[0]) * r, dLon = (b[1] - a[1]) * r
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLon / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(x))
}

const piano = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/** I tre locali con foto più vicini a un punto (o alla città del ristorante, se il punto manca). */
export function vicini(lat: number | null | undefined, lon: number | null | undefined, citta: string | null | undefined, n = 3): LocaleGuida[] {
  const tutti = Object.values(ELENCHI).flatMap(e => [...(e?.ristoranti || []), ...(e?.pizzerie || [])]).filter(x => x.foto && x.lat && x.lon)
  let punto: [number, number] | null = lat && lon ? [lat, lon] : null
  if (!punto && citta) {
    const c = piano(citta)
    const stesso = tutti.find(x => piano(x.localita) === c)
    const zona = CITTA.find(z => Object.values(z.nome).some(v => piano(v) === c))
    punto = stesso ? [stesso.lat!, stesso.lon!] : zona ? zona.c : null
  }
  if (!punto) return []
  const p = punto
  const visti = new Set<string>()
  return tutti
    .map(x => ({ x, d: km(p, [x.lat!, x.lon!]) }))
    .sort((a, b) => a.d - b.d)
    .map(({ x }) => x)
    .filter(x => (visti.has(x.nome) ? false : (visti.add(x.nome), true)))
    .slice(0, n)
}

const arco = (src?: string, lettera?: string) => src
  ? <img src={src} alt="" style={{ width: 76, height: 96, objectFit: 'cover', borderRadius: '38px 38px 8px 8px', flex: 'none' }} />
  : <div aria-hidden="true" style={{ width: 76, height: 96, borderRadius: '38px 38px 8px 8px', background: '#efe6d6', color: ORO, fontSize: 30, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }} className="font-cooper">{lettera}</div>

function Scheda({ nome, indirizzo, fonte, nota, foto, lettera, ultima }: { nome: string; indirizzo: string; fonte: string; nota?: string; foto?: string; lettera?: string; ultima?: boolean }) {
  return (
    <div style={{ display: 'flex', gap: 14, padding: '14px 0', borderBottom: ultima ? 0 : '1px solid #e8e2d6' }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="font-cooper" style={{ fontSize: 19, fontWeight: 700, lineHeight: 1.2 }}>{nome}</div>
        <div style={{ fontSize: 13, color: '#555', margin: '3px 0' }}>{indirizzo}</div>
        <div style={{ fontSize: 13, color: ORO, marginBottom: 4 }}>{fonte}</div>
        {nota && <div style={{ fontSize: 14, lineHeight: '20px', color: '#333' }}>{nota}</div>}
      </div>
      {arco(foto, lettera)}
    </div>
  )
}

// Archi in fila (pagina di iscrizione, design 2 scelto da Cirano il 10.12.2026): l'arco tratteggiato a sinistra (Cirano, 10.12.2026), poi tre locali vicini.
const QUI: Record<Lingua, string> = { it: 'Il vostro locale qui', de: 'Ihr Lokal hier', fr: 'Votre établissement ici', en: 'Your restaurant here' }
function Archi({ lang, nome, lista }: { lang: Lingua; nome: string; lista: LocaleGuida[] }) {
  return (
    <section className="tv-vicini" style={{ color: 'var(--tv-testo, #1a1a1a)' }}>
      <h2 style={{ fontSize: 26, fontWeight: 800, margin: '0 0 18px' }}>{T[lang].titolo}</h2>
      <div className="tv-archi">
        <div style={{ textAlign: 'center', minWidth: 0 }}>
          <div style={{ width: '100%', aspectRatio: '4 / 5', border: `2px dashed ${ROSSO}`, borderRadius: '999px 999px 14px 14px', background: 'var(--tv-rosa, #fff7f7)', color: ROSSO, fontWeight: 800, fontSize: 16, lineHeight: 1.3, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 12px', boxSizing: 'border-box' }}>{QUI[lang]}</div>
          <div className="font-cooper" style={{ fontSize: 17, fontWeight: 700, marginTop: 10, lineHeight: 1.2, color: ROSSO }}>{nome}</div>
        </div>
        {lista.map(x => (
          <div key={x.nome} style={{ textAlign: 'center', minWidth: 0 }}>
            <img src={x.foto} alt="" style={{ width: '100%', aspectRatio: '4 / 5', objectFit: 'cover', borderRadius: '999px 999px 14px 14px', display: 'block' }} />
            <div className="font-cooper" style={{ fontSize: 17, fontWeight: 700, marginTop: 10, lineHeight: 1.2 }}>{x.nome}</div>
            <div style={{ fontSize: 13, color: 'var(--tv-grigio, #555)' }}>{x.localita}</div>
          </div>
        ))}
      </div>
    </section>
  )
}

export default function GuidaVicini({ lang, nome, indirizzo, lat, lon, citta, archi }: { lang: Lingua; nome: string; indirizzo: string; lat?: number | null; lon?: number | null; citta?: string | null; archi?: boolean }) {
  const lista = vicini(lat, lon, citta)
  if (!lista.length) return null
  const t = T[lang]
  if (archi) return <Archi lang={lang} nome={nome} lista={lista} />
  return (
    <section className="tv-vicini" style={{ color: '#1a1a1a', background: '#fff', border: '1px solid #ece6da', borderRadius: 20, padding: '22px 22px 16px', marginBottom: 28 }}>
      <h2 style={{ fontSize: 22, fontWeight: 800, margin: '0 0 4px' }}>{t.titolo}</h2>
      {lista.map((x, i) => (
        <Scheda key={x.nome} nome={x.nome} indirizzo={`${x.indirizzo}, ${x.cap} ${x.localita}`} fonte={x.fonte} nota={(lang !== 'it' && x.note?.[lang]) || x.nota} foto={x.foto} ultima={i === lista.length - 1} />
      ))}
      <div style={{ marginTop: 12, border: `2px dashed ${ROSSO}`, borderRadius: 16, padding: '2px 14px', background: '#fff7f7' }}>
        <Scheda nome={nome} indirizzo={indirizzo} fonte={t.posto} nota={t.gratis} lettera={(nome.trim()[0] || '?').toUpperCase()} ultima />
      </div>
    </section>
  )
}
