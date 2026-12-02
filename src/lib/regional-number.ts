import type { Language } from './regions'

// Explicit separators keep SSR and browsers with different ICU versions in sync.
// Numeric prices remain Latin digits; the currency code is displayed separately.
export function regionalNumber(value: number, language: Language): string {
  if (!Number.isFinite(value)) return '—'
  const commaDecimal = !['en', 'ar'].includes(language)
  const group = ['ru', 'uk', 'fr', 'ka'].includes(language) ? '\u00a0' : commaDecimal ? '.' : ','
  const [integer, fraction] = (Math.round((value + Number.EPSILON) * 100) / 100).toFixed(2).split('.')
  const whole = integer.replace(/\B(?=(\d{3})+(?!\d))/g, group)
  const decimals = fraction.replace(/0+$/, '')
  return whole + (decimals ? (commaDecimal ? ',' : '.') + decimals : '')
}
