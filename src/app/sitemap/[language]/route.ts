import sitemap from '@/lib/sitemap'
import { isSeoLanguage } from '@/lib/language-routing'
import { sitemapResponse } from '@/lib/sitemap-xml'

export const dynamic = 'force-dynamic'

export async function GET(_request: Request, { params }: { params: Promise<{ language: string }> }) {
  const { language } = await params
  const code = language.endsWith('.xml') ? language.slice(0, -4) : ''
  if (!isSeoLanguage(code)) return new Response('Not found', { status: 404 })
  return sitemapResponse(sitemap({ id: code }))
}
