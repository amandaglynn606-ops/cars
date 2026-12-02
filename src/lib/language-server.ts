import 'server-only'
import { cache } from 'react'
import { headers } from 'next/headers'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import type { Metadata } from 'next'
import { siteConfig } from './config'
import { isSeoLanguage, languagePath, seoLanguages } from './language-routing'
import seoCopy from '../../data/seo-metadata.json'

export const languageContext = cache(async () => {
  const requestHeaders = await headers()
  const candidate = requestHeaders.get('x-site-language') || 'en'
  const language = isSeoLanguage(candidate) ? candidate : 'en'
  const dictionary: Record<string, string> = language === 'en' ? {} : JSON.parse(await readFile(path.join(process.cwd(), 'public/locales', language + '.json'), 'utf8'))
  const t = (value: string) => dictionary[value.replace(/\s+/g, ' ').trim()] || value
  return { language, dictionary, t, pathname: requestHeaders.get('x-site-path') || '/' }
})
export async function localizedMetadata(source: unknown): Promise<Metadata> {
  const meta = source as Metadata
  const { language, t, pathname } = await languageContext()
  const original = meta.alternates?.canonical
  const canonical = typeof original === 'string' ? new URL(original, siteConfig.url).pathname : pathname
  const privatePage = /^\/(?:admin|api|book)(?:\/|$)/.test(canonical)
  const rawTitle = typeof meta.title === 'string' ? meta.title : (meta.title && 'default' in meta.title ? meta.title.default : 'Luxury Car Rental in Dubai')
  const originalTitle = String(rawTitle).replace(/(?:\s*\|\s*Zavi)+$/i, '') + ' | Zavi'
  const override = (seoCopy as Record<string, Record<string, {title: string; description: string}>>)[canonical]?.[language]
  const title = override?.title || t(originalTitle)
  const description = override?.description || t(meta.description || siteConfig.description)
  const url = siteConfig.url + languagePath(canonical, language)
  const indexable = !privatePage && !(typeof meta.robots === 'object' && meta.robots?.index === false)
  return {
    ...meta, metadataBase: new URL(siteConfig.url), title: { absolute: title }, description,
    alternates: { canonical: url, ...(indexable ? { languages: Object.fromEntries([...seoLanguages.map(code => [code, siteConfig.url + languagePath(canonical, code)]), ['x-default', siteConfig.url + canonical]]) } : {}) },
    robots: indexable ? { index: true, follow: true, 'max-image-preview': 'large' } : { index: false, follow: !canonical.startsWith('/admin') },
    openGraph: { ...meta.openGraph, title, description, url, locale: { en: 'en_AE', ar: 'ar_AE', ru: 'ru_RU', tr: 'tr_TR', de: 'de_DE', nl: 'nl_NL', az: 'az_AZ', ka: 'ka_GE', it: 'it_IT', fr: 'fr_FR', uk: 'uk_UA' }[language], siteName: 'Zavi' },
    twitter: { ...meta.twitter, title, description },
    other: { ...meta.other, 'geo.region': 'AE', 'geo.placename': 'Dubai, United Arab Emirates' } as unknown as Metadata['other'],
  }
}
export async function localDestination(value: string) { return languagePath(value, (await languageContext()).language) }
export async function translatedSchema(value: unknown): Promise<unknown> {
  const { language, t } = await languageContext()
  const walk = (item: unknown, key = ''): unknown => {
    if (Array.isArray(item)) return item.map(child => walk(child, key))
    if (item && typeof item === 'object') return Object.fromEntries(Object.entries(item).map(([k, v]) => [k, walk(v, k)]))
    if (typeof item !== 'string') return item
    if (key === 'inLanguage') return language
    if (['url', '@id', 'item'].includes(key) && item.startsWith(siteConfig.url)) return siteConfig.url + languagePath(item.slice(siteConfig.url.length) || '/', language)
    return ['name', 'description', 'headline', 'text'].includes(key) ? t(item) : item
  }
  return walk(value)
}
