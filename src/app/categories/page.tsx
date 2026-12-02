import { localizedMetadata } from '@/lib/language-server'
import DirectoryPage from '@/components/DirectoryPage'
 const sourceMetadata = {
  title: 'Rental Car Categories',
  description:
    'Browse Zavi rental cars by category, including SUVs, sports cars, saloons and convertibles. Explore listed vehicles and daily rates.',
  alternates: { canonical: '/categories' },
}
export default function Page() {
  return <DirectoryPage type="category" />
}

export async function generateMetadata() { return localizedMetadata(sourceMetadata) }
