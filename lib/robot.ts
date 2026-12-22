// Robot che eseguono le pagine (Cirano, 23.12.2026, costi Vercel): Baidu, Google, Bing e i finti
// browser chiamavano banner, presenze, reazioni e voti come lettori veri. Erano un terzo delle
// richieste pubbliche al gestionale e gonfiavano le impressioni dei banner. Per loro niente chiamate.
const RE = /bot|spider|crawl|slurp|baidu|yandex|bingpreview|headless|lighthouse|pagespeed|google-|facebookexternalhit|bytespider|petal|semrush|ahrefs|\(HTML, like Gecko/i
const RE_INDICE = /googlebot|bingbot/i

let esito: boolean | null = null

export function eRobot(): boolean {
  if (esito !== null) return esito
  try { esito = !!(navigator as any).webdriver || RE.test(navigator.userAgent || '') } catch { esito = false }
  return esito
}

/** Robot dei motori principali: per loro restano i contenuti utili all'indice, come i commenti. */
export function eMotoreIndice(): boolean {
  try { return RE_INDICE.test(navigator.userAgent || '') } catch { return false }
}
