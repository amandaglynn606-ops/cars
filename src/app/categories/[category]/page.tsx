import { localizedMetadata } from '@/lib/language-server'
import { notFound } from 'next/navigation'
import { findBodyTypeBySlug } from '@/lib/fleet'
import CollectionPage from '@/components/CollectionPage'
 async function sourceMetadata({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params
  const name = findBodyTypeBySlug(category)
  return {
    title: name ? name + ' Car Rental in Dubai' : 'Collection not found',
    description: name
      ? `Browse the ${name} rental category in Dubai. Explore vehicles, listed daily rates and photos, then choose your rental dates.`
      : undefined,
    alternates: { canonical: '/categories/' + category },
  }
}
export default async function Page({ params }: { params: Promise<{ category: string }> }) {
  const name = findBodyTypeBySlug((await params).category)
  if (!name) notFound()
  return <CollectionPage name={name} type="category" />
}

export async function generateMetadata(...args: Parameters<typeof sourceMetadata>) { return localizedMetadata(await sourceMetadata(...args)) }
