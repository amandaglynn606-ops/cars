import test from 'node:test'
import assert from 'node:assert/strict'
import { moduleURL } from './load-module.mjs'

const { sitemapResponse } = await import(await moduleURL('src/lib/sitemap-xml.ts'))

test('sitemaps escape XML, preserve real modification dates, and omit bulk alternates when requested', async () => {
  const entries = [{
    url: 'https://example.com/?a=1&b=2',
    lastModified: new Date('2026-12-01T00:00:00Z'),
    alternates: { languages: { en: 'https://example.com/?a=1&b=2' } },
  }]
  const response = sitemapResponse(entries)
  assert.equal(response.status, 200)
  assert.match(response.headers.get('content-type'), /^application\/xml/)
  assert.match(response.headers.get('cache-control'), /s-maxage=3600/)
  const xml = await response.text()
  assert.match(xml, /<loc>https:\/\/example.com\/\?a=1&amp;b=2<\/loc>/)
  assert.match(xml, /<lastmod>2026-12-01T00:00:00.000Z<\/lastmod>/)
  assert.match(xml, /hreflang="en" href="https:\/\/example.com\/\?a=1&amp;b=2"/)
  assert.doesNotMatch(await sitemapResponse(entries, false).text(), /<xhtml:link/)
})
