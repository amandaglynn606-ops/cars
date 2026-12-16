import { NextRequest, NextResponse } from 'next/server'
import { splitLanguagePath } from './lib/language-routing'
export function middleware(request: NextRequest) {
  const localized = splitLanguagePath(request.nextUrl.pathname)
  if (localized.language !== 'en' && /^\/(?:admin|api|_next|locales|uploads)(?:\/|$)/.test(localized.path)) return new NextResponse('Not found', { status: 404 })
  if (localized.path === '/robots.txt') return new NextResponse('Not found', { status: 404, headers: { 'Content-Type': 'text/plain', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' } })
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64')
  const dev = process.env.NODE_ENV !== 'production'
  const policy = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}'${dev ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "connect-src 'self' https://zavi-rental-inquiries.powerhaus-preview.workers.dev",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ')
  const headers = new Headers(request.headers)
  headers.set('x-nonce', nonce)
  headers.set('x-site-language', localized.language)
  headers.set('x-site-path', localized.path)
  headers.set('Content-Security-Policy', policy)
  const rewritten = new URL(request.url)
  rewritten.pathname = localized.path
  const response = localized.language === 'en' ? NextResponse.next({ request: { headers } }) : NextResponse.rewrite(rewritten, { request: { headers } })
  response.headers.set('Content-Language', localized.language)
  response.headers.set('Content-Security-Policy', policy)
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('Referrer-Policy', 'same-origin')
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()')
  if (request.nextUrl.pathname.startsWith('/admin') || request.nextUrl.pathname.startsWith('/api/'))
    response.headers.set('Cache-Control', 'no-store')
  return response
}
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|icon.svg|uploads/|fleet/.*\\.(?:webp|png|jpg|jpeg|avif)).*)',
  ],
}
