import { seoLanguages } from '@/lib/language-routing'
import { siteConfig } from '@/lib/config'

export function GET() {
  const entries = seoLanguages.map(code => `<sitemap><loc>${siteConfig.url}/sitemap/${code}.xml</loc></sitemap>`).join('')
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries}</sitemapindex>`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  })
}
