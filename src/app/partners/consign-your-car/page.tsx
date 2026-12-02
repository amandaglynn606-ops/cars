import { localizedMetadata } from '@/lib/language-server'
﻿import PartnerLanding from '@/components/PartnerLanding'
 const sourceMetadata = {
  title: 'Consign your car with Zavi',
  description:
    'Apply to consign your car with Zavi. Share your vehicle details and discuss rental potential, management and consignment terms.',
  alternates: { canonical: '/partners/consign-your-car' },
}
export default function Page() {
  return <PartnerLanding type="consignment" />
}

export async function generateMetadata() { return localizedMetadata(sourceMetadata) }
