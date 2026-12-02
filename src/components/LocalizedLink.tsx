'use client'
import Link from 'next/link'
import type { ComponentProps } from 'react'
import { useRegional } from './RegionalProvider'
import { languagePath } from '@/lib/language-routing'
export default function LocalizedLink({ href, ...props }: ComponentProps<typeof Link>) {
  const { language } = useRegional()
  const localized = typeof href === 'string' ? languagePath(href, language) : { ...href, pathname: href.pathname ? languagePath(href.pathname, language) : href.pathname }
  return <Link {...props} href={localized} />
}
