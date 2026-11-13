import type { MetadataRoute } from 'next'

export const dynamic = 'force-static'

// Tutto aperto, motori AI compresi: essere letti e citati da ChatGPT, Claude, Perplexity,
// Gemini e Copilot e' presenza (GEO/AEO). Le regole esplicite per i loro crawler dicono
// a chiare lettere che il permesso c'e'; la guida per loro e' /llms.txt.
const AI = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User',
  'Google-Extended', 'Applebot-Extended', 'Bingbot', 'CCBot', 'meta-externalagent', 'MistralAI-User', 'DuckAssistBot']

// /account NON va qui: ha gia' <meta robots noindex> e ci arrivano i 301 dai vecchi URL
// Webflow (/sign-up, /log-in...). Bloccata qui, Google non legge il noindex e segnala
// "Bloccata da robots.txt" (ott 2026).
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/' }, // /lavoro/aziende e /lavoro/offerta hanno gia' noindex: bloccarle qui impediva a Google di leggerlo (13.11.2026)
      { userAgent: AI, allow: '/' },
    ],
    sitemap: ['https://www.tuttoitalia.ch/sitemap.xml', 'https://www.tuttoitalia.ch/news-sitemap.xml'],
  }
}
