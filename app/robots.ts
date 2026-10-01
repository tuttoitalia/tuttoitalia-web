import type { MetadataRoute } from 'next'

export const dynamic = 'force-static'

// Tutto aperto, motori AI compresi: essere letti e citati da ChatGPT, Claude, Perplexity,
// Gemini e Copilot e' presenza (GEO/AEO). Le regole esplicite per i loro crawler dicono
// a chiare lettere che il permesso c'e'; la guida per loro e' /llms.txt.
const AI = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User',
  'Google-Extended', 'Applebot-Extended', 'Bingbot', 'CCBot', 'meta-externalagent', 'MistralAI-User', 'DuckAssistBot']

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/account', '/lavoro/aziende', '/lavoro/offerta'] },
      { userAgent: AI, allow: '/' },
    ],
    sitemap: ['https://www.tuttoitalia.ch/sitemap.xml', 'https://www.tuttoitalia.ch/news-sitemap.xml'],
  }
}
