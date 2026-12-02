import { localizedMetadata } from '@/lib/language-server'
﻿import PartnerLanding from '@/components/PartnerLanding'
 const sourceMetadata = {
  title: 'Monthly Car Listing Subscriptions for Rental Agencies',
  description:
    'Apply for a monthly subscription to display your rental cars on Zavi. Submit your agency and fleet details to discuss fees, listing approval and subscription terms.',
  alternates: { canonical: '/partners/rental-agencies' },
}
export default function Page() {
  return <PartnerLanding type="business" />
}

export async function generateMetadata() { return localizedMetadata(sourceMetadata) }
