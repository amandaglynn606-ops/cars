import sitemap from '@/lib/sitemap'
import { sitemapResponse } from '@/lib/sitemap-xml'

export const dynamic = 'force-dynamic'

export function GET() {
  // Keep the complete URL list below Vercel's response limit. Reciprocal
  // hreflang remains in every page head and the per-language sitemaps.
  return sitemapResponse(sitemap(), false)
}
