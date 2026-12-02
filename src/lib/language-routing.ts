export const seoLanguages = ['en', 'ar', 'ru', 'tr', 'de', 'nl', 'az', 'ka', 'it', 'fr', 'uk'] as const
export type SeoLanguage = (typeof seoLanguages)[number]
export const isSeoLanguage = (value: string): value is SeoLanguage => seoLanguages.some(code => code === value)
export function splitLanguagePath(value: string): { language: SeoLanguage; path: string } {
  const match = /^\/(ar|ru|tr|de|nl|az|ka|it|fr|uk)(?=\/|\?|#|$)/.exec(value)
  const remainder = match ? value.slice(match[0].length) : value
  return { language: match ? match[1] as SeoLanguage : 'en', path: remainder.startsWith('/') ? remainder : '/' + remainder }
}
export function languagePath(value: string, language: string): string {
  if (!value.startsWith('/') || value.startsWith('//') || /^\/(?:api|admin|_next|locales|uploads)(?:\/|$)/.test(value) || /\.[a-z0-9]+(?:[?#]|$)/i.test(value)) return value
  const path = splitLanguagePath(value).path
  if (/^\/(?:api|admin|_next|locales|uploads)(?:\/|$)/.test(path)) return path
  return !isSeoLanguage(language) || language === 'en' ? path : '/' + language + (path === '/' ? '' : path)
}
