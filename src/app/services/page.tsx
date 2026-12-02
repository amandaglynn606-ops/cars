import { localDestination } from '@/lib/language-server'
import { permanentRedirect } from 'next/navigation'
export default async function Page() {
  permanentRedirect(await localDestination('/about'))
}
