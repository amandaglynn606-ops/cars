import type { MetadataRoute } from 'next'
import { canonicalPages } from '@/lib/seo-pages'
import { seoLanguages, languagePath, isSeoLanguage } from '@/lib/language-routing'
import { siteConfig } from '@/lib/config'
export const dynamic = 'force-dynamic'
export async function generateSitemaps() { return seoLanguages.map(id => ({ id })) }
export default function sitemap({ id }: { id?: string } = {}): MetadataRoute.Sitemap {
  const selected = id ? (isSeoLanguage(id) ? [id] : []) : seoLanguages
  return canonicalPages().flatMap(entry => {
    const pathname = new URL(entry.url).pathname
    const languages = Object.fromEntries([...seoLanguages.map(code => [code, siteConfig.url + languagePath(pathname, code)]), ['x-default', siteConfig.url + pathname]])
    return selected.map(code => ({ ...entry, url: languages[code], alternates: { languages } }))
  })
}
