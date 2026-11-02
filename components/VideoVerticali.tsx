'use client'

// Video verticali nel testo dell'articolo (Cirano, 02.11.2026): «riducilo del 30% ai lati e quindi in
// proporzione». Il formato si conosce solo quando il browser legge il video: allora, se e' piu' alto
// che largo, prende la classe .video-verticale (70% della colonna, centrato; stile in globals.css).
import { useEffect } from 'react'

export default function VideoVerticali() {
  useEffect(() => {
    const segna = (v: HTMLVideoElement) => {
      if (v.videoHeight > v.videoWidth) (v.closest('figure') || v).classList.add('video-verticale')
    }
    document.querySelectorAll<HTMLVideoElement>('.article-body video').forEach(v => {
      if (v.readyState >= 1) segna(v)
      else v.addEventListener('loadedmetadata', () => segna(v), { once: true })
    })
  }, [])
  return null
}
