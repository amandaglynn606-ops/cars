import { localizedMetadata } from '@/lib/language-server'
import DirectoryPage from '@/components/DirectoryPage'
 const sourceMetadata = {
  title: 'Rental Car Brands',
  description:
    'Browse the brands listed in the Zavi fleet. Choose a brand to review models, photos and daily rental rates in Dubai.',
  alternates: { canonical: '/brands' },
}
export default function Page() {
  return <DirectoryPage type="brand" />
}

export async function generateMetadata() { return localizedMetadata(sourceMetadata) }
