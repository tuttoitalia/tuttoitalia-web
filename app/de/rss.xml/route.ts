import { feedRss } from '@/lib/feed'

export const dynamic = 'force-static'

export function GET() {
  return new Response(feedRss('de'), {
    headers: { 'content-type': 'application/rss+xml; charset=utf-8' },
  })
}
