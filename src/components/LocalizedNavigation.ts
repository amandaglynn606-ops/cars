'use client'
import { useRouter as useNextRouter, usePathname as useNextPathname } from 'next/navigation'
import { useRegional } from './RegionalProvider'
import { languagePath, splitLanguagePath } from '@/lib/language-routing'
export { useSearchParams } from 'next/navigation'
export function usePathname() { return splitLanguagePath(useNextPathname()).path }
export function useRouter() {
  const router = useNextRouter(), { language } = useRegional()
  return { ...router,
    push: (href: string, options?: Parameters<typeof router.push>[1]) => router.push(languagePath(href, language), options),
    replace: (href: string, options?: Parameters<typeof router.replace>[1]) => router.replace(languagePath(href, language), options),
  }
}
