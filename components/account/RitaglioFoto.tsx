'use client'
// Ritaglio della foto profilo prima del caricamento (Cirano, 28.10.2026): la foto scelta si apre in una
// finestra con un cerchio. Si sposta trascinandola (dito o mouse) e si ingrandisce con il cursore o con la
// rotella; «Usa questa foto» salva un quadrato di 600 px, quello dentro al cerchio.
import { useCallback, useEffect, useRef, useState } from 'react'
import type { Lang } from '@/lib/i18n'

const T: Record<Lang, { titolo: string; aiuto: string; zoom: string; annulla: string; usa: string }> = {
  it: { titolo: 'Ritaglia la foto', aiuto: 'Trascina la foto per spostarla. Usa il cursore per ingrandirla.', zoom: 'Ingrandimento', annulla: 'Annulla', usa: 'Usa questa foto' },
  de: { titolo: 'Foto zuschneiden', aiuto: 'Ziehen Sie das Foto, um es zu verschieben. Mit dem Regler vergrössern Sie es.', zoom: 'Vergrösserung', annulla: 'Abbrechen', usa: 'Dieses Foto verwenden' },
  fr: { titolo: 'Recadrer la photo', aiuto: 'Faites glisser la photo pour la déplacer. Utilisez le curseur pour l’agrandir.', zoom: 'Agrandissement', annulla: 'Annuler', usa: 'Utiliser cette photo' },
  en: { titolo: 'Crop the photo', aiuto: 'Drag the photo to move it. Use the slider to zoom in.', zoom: 'Zoom', annulla: 'Cancel', usa: 'Use this photo' },
}

const LATO = 600 // pixel della foto salvata

export default function RitaglioFoto({ file, lang, onAnnulla, onFatto }: {
  file: File; lang: Lang; onAnnulla: () => void; onFatto: (f: File) => void
}) {
  const t = T[lang] || T.it
  const [src] = useState(() => URL.createObjectURL(file))
  const [img, setImg] = useState<HTMLImageElement | null>(null)
  const [S, setS] = useState(300)            // lato del riquadro sullo schermo
  const [zoom, setZoom] = useState(1)
  const [pos, setPos] = useState({ x: 0, y: 0 }) // angolo in alto a sinistra della foto nel riquadro
  const trascina = useRef<{ px: number; py: number; x: number; y: number } | null>(null)

  useEffect(() => () => URL.revokeObjectURL(src), [src])
  useEffect(() => {
    const misura = () => setS(Math.min(320, Math.round(window.innerWidth * 0.78)))
    misura(); window.addEventListener('resize', misura)
    return () => window.removeEventListener('resize', misura)
  }, [])
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onAnnulla() }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onAnnulla])

  // la foto copre sempre tutto il riquadro: base = il lato corto riempie il riquadro
  const scala = img ? (S / Math.min(img.naturalWidth, img.naturalHeight)) * zoom : 1
  const w = img ? img.naturalWidth * scala : S
  const h = img ? img.naturalHeight * scala : S
  const blocca = useCallback((x: number, y: number, ww: number, hh: number) =>
    ({ x: Math.min(0, Math.max(S - ww, x)), y: Math.min(0, Math.max(S - hh, y)) }), [S])

  useEffect(() => { // foto caricata o riquadro cambiato: centrata
    if (!img) return
    const b = S / Math.min(img.naturalWidth, img.naturalHeight)
    setZoom(1)
    setPos({ x: (S - img.naturalWidth * b) / 2, y: (S - img.naturalHeight * b) / 2 })
  }, [img, S])

  function cambiaZoom(nz: number) {
    if (!img) return
    nz = Math.max(1, Math.min(4, nz))
    const b = S / Math.min(img.naturalWidth, img.naturalHeight)
    // resta fermo il punto al centro del riquadro
    const cx = (S / 2 - pos.x) / (b * zoom), cy = (S / 2 - pos.y) / (b * zoom)
    const nw = img.naturalWidth * b * nz, nh = img.naturalHeight * b * nz
    setZoom(nz)
    setPos(blocca(S / 2 - cx * b * nz, S / 2 - cy * b * nz, nw, nh))
  }

  function usa() {
    if (!img) return
    const c = document.createElement('canvas')
    c.width = LATO; c.height = LATO
    const ctx = c.getContext('2d')
    if (!ctx) return
    const lato = S / scala
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, LATO, LATO)
    ctx.drawImage(img, -pos.x / scala, -pos.y / scala, lato, lato, 0, 0, LATO, LATO)
    c.toBlob(b => {
      if (!b) return
      const nome = (file.name.replace(/\.[^.]+$/, '') || 'foto') + '.jpg'
      onFatto(new File([b], nome, { type: 'image/jpeg' }))
    }, 'image/jpeg', 0.9)
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 px-4" role="dialog" aria-modal="true" aria-labelledby="ritaglio-titolo"
      onClick={e => { if (e.target === e.currentTarget) onAnnulla() }}>
      <div className="w-full max-w-[400px] rounded-[20px] bg-card p-5 shadow-2xl">
        <h2 id="ritaglio-titolo" className="font-cooper font-semibold text-[19px] text-ink">{t.titolo}</h2>
        <p className="font-sans text-[14px] text-meta mt-0.5">{t.aiuto}</p>

        <div className="relative mx-auto mt-4 overflow-hidden rounded-[14px] bg-night select-none touch-none cursor-grab active:cursor-grabbing"
          style={{ width: S, height: S }}
          onPointerDown={e => { (e.target as HTMLElement).setPointerCapture?.(e.pointerId); trascina.current = { px: e.clientX, py: e.clientY, x: pos.x, y: pos.y } }}
          onPointerMove={e => { const d = trascina.current; if (d) setPos(blocca(d.x + e.clientX - d.px, d.y + e.clientY - d.py, w, h)) }}
          onPointerUp={() => { trascina.current = null }}
          onPointerCancel={() => { trascina.current = null }}
          onWheel={e => cambiaZoom(zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08))}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt="" draggable={false} onLoad={e => setImg(e.currentTarget)}
            className="absolute max-w-none pointer-events-none" style={{ left: pos.x, top: pos.y, width: w, height: h }} />
          {/* cerchio: fuori si vede scurito, dentro la parte che diventa la foto profilo */}
          <div className="pointer-events-none absolute inset-0 rounded-full shadow-[0_0_0_9999px_rgba(0,0,0,.55)] ring-2 ring-white/90" />
        </div>

        <label htmlFor="ritaglio-zoom" className="mt-4 block font-sans text-[13px] font-semibold text-ink">{t.zoom}</label>
        <input id="ritaglio-zoom" type="range" min={1} max={4} step={0.01} value={zoom} onChange={e => cambiaZoom(Number(e.target.value))}
          className="mt-1 w-full accent-[#0a7343]" />

        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onAnnulla} className="rounded-full border border-line px-4 py-2 font-sans text-[14px] font-semibold text-ink hover:border-ink">{t.annulla}</button>
          <button type="button" onClick={usa} disabled={!img} className="rounded-full bg-[#0a7343] px-4 py-2 font-sans text-[14px] font-semibold text-white hover:bg-[#085c36] disabled:opacity-50">{t.usa}</button>
        </div>
      </div>
    </div>
  )
}
