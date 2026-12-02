import { headers } from 'next/headers'
import { siteConfig } from '@/lib/config'
import { languageContext } from '@/lib/language-server'
import { languagePath } from '@/lib/language-routing'

export default async function SiteSchema() {
  const { language, t } = await languageContext()
  const businessId = siteConfig.url + '/#business'
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'AutoRental', '@id': businessId, name: 'Zavi',
        alternateName: 'Dubai Luxury Car Rentals', url: siteConfig.url,
        description: t(siteConfig.description), telephone: '+' + siteConfig.whatsappNumber,
        address: { '@type': 'PostalAddress', addressLocality: 'Dubai', addressCountry: 'AE' },
        areaServed: { '@type': 'Country', name: 'United Arab Emirates', identifier: 'AE' },
        currenciesAccepted: 'AED',
      },
      {
        '@type': 'WebSite', '@id': siteConfig.url + '/#website', name: 'Zavi',
        url: siteConfig.url + languagePath('/', language), inLanguage: language,
        publisher: { '@id': businessId },
      },
    ],
  }
  // Browsers hide the nonce attribute from getAttribute during hydration.
  return <script suppressHydrationWarning nonce={(await headers()).get('x-nonce') || undefined} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
}
