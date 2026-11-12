// Generato da scripts/prep-banner.mjs: creativi segnaposto per gli spazi banner.
// Da sostituire con le campagne reali servite dal gestionale (my.tuttoitalia.ch).
import impostazioni from '@/content/impostazioni.json'

// Elenco di riserva: vale finche' nel gestionale (Campagne > Banner segnaposto) non si toglie niente.
const STATICO: Record<string, string[]> = {
  "leaderboard": [
    "https://media.tuttoitalia.ch/banner/brignano-banner-top-1000x220.webp",
    "https://media.tuttoitalia.ch/banner/brignano-bannerleaderboard-1400x160.webp",
    "https://media.tuttoitalia.ch/banner/gnp-afterhours-tuttoitalia-1400x160.webp",
    "https://media.tuttoitalia.ch/banner/gnp-afterhours-tuttoitalia-1000x220.webp"
  ],
  "square": [
    "https://media.tuttoitalia.ch/banner/enniomorricone2027-banner-674x674.webp",
    "https://media.tuttoitalia.ch/banner/gnp-afterhours-tuttoitalia-1000x1000.webp",
    "https://media.tuttoitalia.ch/banner/enniomorricone2027-keyvisual-quad-tour.webp",
    "https://media.tuttoitalia.ch/banner/gvg2026-instagramm-small.webp"
  ],
  "background": [
    "https://media.tuttoitalia.ch/banner/il-volo-slide-3840x2160.webp",
    "https://media.tuttoitalia.ch/banner/verdi-3840-2160-slide.webp",
    "https://media.tuttoitalia.ch/banner/gnp-afterhours-tuttoitalia-1920x1080.webp",
    "https://media.tuttoitalia.ch/banner/enniomorricone2027-eboard-hd.webp",
    "https://media.tuttoitalia.ch/banner/gvg2026-eboard-hd-tour.webp"
  ],
  "vertical": [
    "https://media.tuttoitalia.ch/banner/gnp-afterhours-tuttoitalia-230x740.webp",
    "https://media.tuttoitalia.ch/banner/enniomorricone2027-banner-1080x1920.webp"
  ]
}

// L'elenco vero arriva dal gestionale (sito_impostazioni 'banner_segnaposto', scaricato a ogni
// ricostruzione in content/impostazioni.json); se manca, resta quello qui sopra.
const dalGestionale = (impostazioni as { bannerSegnaposto?: Record<string, string[]> | null }).bannerSegnaposto
export const BANNER_SEGNAPOSTO: Record<string, string[]> = dalGestionale && typeof dalGestionale === 'object' ? dalGestionale : STATICO

// Banner verde Tuttoitalia «La tua pubblicita' qui» (BannerVeneziana) messo in pausa dal gestionale
// (Campagne > Banner segnaposto, 12.11.2026): senza campagna ne' segnaposto lo spazio resta vuoto.
export const HOUSE_IN_PAUSA = (impostazioni as { bannerHousePausa?: unknown }).bannerHousePausa === true
