import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'

const base = process.env.SEO_BASE_URL || 'http://127.0.0.1:43117'
const canonical = 'https://www.dubailuxurycarrentals.ae'
const verification = 'f0G71s_SHu235O7vysMA6IilXNP7gCBCar_7tVK0bAg'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const parser = await browser.newPage()
const failures = [], results = []
await mkdir('.local', { recursive: true })
try {
  const sitemap = await fetch(base + '/sitemap.xml')
  assert.equal(sitemap.status, 200)
  const root = await sitemap.text()
  assert.match(root, /<urlset /)
  assert.ok(Buffer.byteLength(root) < 4_000_000)
  const rootUrls = [...root.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1])
  const sitemapUrls = ['en', 'ar', 'ru', 'tr', 'de', 'nl', 'az', 'ka', 'it', 'fr', 'uk'].map(code => canonical + '/sitemap/' + code + '.xml')
  const maps = await Promise.all(sitemapUrls.map(async url => {
    const response = await fetch(base + new URL(url).pathname)
    assert.equal(response.status, 200)
    const body = await response.text()
    assert.ok(Buffer.byteLength(body) < 4_000_000)
    return body
  }))
  const xml = maps.join('\n')
  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1])
  assert.equal(new Set(urls).size, urls.length)
  assert.deepEqual([...rootUrls].sort(), [...urls].sort())
  assert.ok(urls.every(url => url.startsWith(canonical + '/')))
  assert.ok(!urls.some(url => /\/(?:admin|book|api)(?:\/|$)/.test(new URL(url).pathname)))
  assert.equal((xml.match(/hreflang="x-default"/g) || []).length, urls.length)
  const selected = process.argv.includes('--all') ? urls : urls.filter(url => /^\/(ar|ru|tr|de|nl|az|ka|it|fr|uk)?$/.test(new URL(url).pathname) || /\/(fleet|about|contact|privacy|locations|events)$/.test(new URL(url).pathname))
  let cursor = 0
  await Promise.all(Array.from({ length: 8 }, async () => {
    while (cursor < selected.length) {
      const url = selected[cursor++], path = new URL(url).pathname
      try {
        const response = await fetch(base + path, { redirect: 'manual', signal: AbortSignal.timeout(45000) })
        assert.equal(response.status, 200)
        assert.ok(!/noindex/i.test(response.headers.get('x-robots-tag') || ''))
        const reader = response.body.getReader(), decoder = new TextDecoder()
        let html = ''
        while (!html.includes('</head>')) {
          const { done, value } = await reader.read()
          if (done) break
          html += decoder.decode(value, { stream: true })
        }
        await reader.cancel()
        const data = await parser.evaluate(html => {
          const doc = new DOMParser().parseFromString(html, 'text/html')
          return {
            language: doc.documentElement.lang, direction: doc.documentElement.dir,
            title: doc.head.querySelector('title')?.textContent,
            description: doc.head.querySelector('meta[name="description"]')?.content,
            verification: doc.head.querySelector('meta[name="google-site-verification"]')?.content,
            robots: doc.head.querySelector('meta[name="robots"]')?.content,
            region: doc.head.querySelector('meta[name="geo.region"]')?.content,
            canonical: doc.head.querySelector('link[rel="canonical"]')?.href,
            alternates: [...doc.head.querySelectorAll('link[hreflang]')].map(e => [e.hreflang, e.href]),
          }
        }, html)
        const language = /^\/(ar|ru|tr|de|nl|az|ka|it|fr|uk)(?:\/|$)/.exec(path)?.[1] || 'en'
        assert.equal(data.language, language)
        assert.equal(data.direction, language === 'ar' ? 'rtl' : 'ltr')
        assert.equal(data.verification, verification)
        assert.equal(data.region, 'AE')
        assert.equal(data.canonical, url)
        assert.ok(data.title?.length > 0 && data.title.length <= 60, 'Title length: ' + data.title)
        assert.ok(data.description?.length > 0 && data.description.length <= 160, 'Description length: ' + data.description)
        assert.ok(!/noindex/.test(data.robots))
        assert.equal(data.alternates.length, 12)
        assert.ok(data.alternates.every(([, value]) => urls.includes(value)))
        results.push({ path, ...data })
      } catch (error) { failures.push({ path, error: error.message }) }
      if ((results.length + failures.length) % 200 === 0) console.log('Checked ' + (results.length + failures.length) + '/' + selected.length)
    }
  }))
  for (const language of ['en', 'ar', 'ru', 'tr', 'de', 'nl', 'az', 'ka', 'it', 'fr', 'uk']) {
    const localized = results.filter(row => row.language === language)
    for (const key of ['title', 'description']) {
      const seen = new Map()
      for (const row of localized) {
        if (seen.has(row[key])) failures.push({ path: row.path, error: 'Duplicate ' + key + ' with ' + seen.get(row[key]) })
        seen.set(row[key], row.path)
      }
    }
    const prefix = language === 'en' ? '' : '/' + language
    assert.equal((await fetch(base + prefix + '/robots.txt')).status, 404)
    const home = await (await fetch(base + (prefix || '/'))).text()
    assert.ok(home.includes('"addressCountry":"AE"'))
    assert.ok(home.includes('"currenciesAccepted":"AED"'))
  }
  const llms = await fetch(base + '/llms.txt')
  assert.equal(llms.status, 200)
  assert.match(await llms.text(), /United Arab Emirates/)
  for (const path of ['/ar/admin', '/de/api/admin/vehicles']) assert.equal((await fetch(base + path)).status, 404)
  await writeFile('.local/seo-audit.json', JSON.stringify({ base, total: urls.length, checked: results.length, failures }, null, 2))
  console.log(JSON.stringify({ total: urls.length, checked: results.length, failures }, null, 2))
  assert.equal(failures.length, 0)
} finally { await browser.close() }
