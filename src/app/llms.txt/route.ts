import { siteConfig } from '@/lib/config'
export function GET() {
  const base = siteConfig.url
  const text = [
    '# Zavi — Dubai Luxury Car Rentals',
    '',
    '> Luxury car rental enquiries in Dubai and the United Arab Emirates, for UAE residents and international visitors.',
    '',
    'Zavi lists vehicle models and rental rates. Availability, driver eligibility, mileage, deposit, insurance, delivery charges and final terms require confirmation. Sending a reservation request does not confirm a booking or take payment. Listed base rates are in AED; optional currency conversions are estimates.',
    '',
    '## Languages',
    '- [English](' + base + ')',
    '',
    '## Public information',
    '- [Fleet and daily rental rates](' + base + '/fleet)',
    '- [Monthly car rentals](' + base + '/monthly-luxury-car-rental)',
    '- [Brands](' + base + '/brands)',
    '- [Vehicle categories](' + base + '/categories)',
    '- [Delivery locations in the UAE](' + base + '/locations)',
    '- [Rental occasions](' + base + '/occasions)',
    '- [Event rental guides](' + base + '/events)',
    '- [About Zavi](' + base + '/about)',
    '- [Contact and rental enquiries](' + base + '/contact)',
    '- [Privacy](' + base + '/privacy)',
    '- [Sitemap](' + base + '/sitemap.xml)',
    '',
  ].join('\n') + '\n'
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } })
}
