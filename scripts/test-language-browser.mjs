import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

const base = process.env.SEO_BASE_URL || 'http://127.0.0.1:43117'
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const errors = [], checks = []
await mkdir('.local', { recursive: true })
try {
  for (const width of [390, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 900 } })
    const page = await context.newPage()
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', message => { if (message.type() === 'error' && /hydration|Minified React error/i.test(message.text())) errors.push(message.text()) })
    for (const language of ['en', 'ar', 'ru', 'tr', 'de', 'nl', 'az', 'ka', 'it', 'fr', 'uk']) {
      const prefix = language === 'en' ? '' : '/' + language
      const dictionary = language === 'en' ? {} : JSON.parse(await readFile('public/locales/' + language + '.json', 'utf8'))
      const t = text => dictionary[text] || text
      await page.goto(base + (prefix || '/'), { waitUntil: 'networkidle' })
      assert.equal(await page.locator('html').getAttribute('lang'), language)
      assert.equal(await page.locator('html').getAttribute('dir'), language === 'ar' ? 'rtl' : 'ltr')
      assert.ok(await page.locator('h1').innerText())
      const logo = await page.locator('.z-topbar-logo').boundingBox()
      const topbar = await page.locator('.z-regional-inner').boundingBox()
      assert.ok(Math.abs(logo.x + logo.width / 2 - topbar.x - topbar.width / 2) <= 2, 'Logo is centered')
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2)
      assert.equal(overflow, false, language + ' overflow at ' + width)
      if (width === 390) {
        await page.locator('.z-menu-toggle').click()
        await page.locator('.z-nav-dialog[open]').waitFor()
        assert.ok(await page.locator('.z-nav-dialog[open] a[href^="' + prefix + '/"]').count())
        await page.getByRole('button', { name: t('Close navigation'), exact: true }).click()
      }
      await page.screenshot({ path: '.local/language-' + language + '-' + width + '.png', fullPage: false })
      await page.goto(base + prefix + '/fleet?brand=bentley', { waitUntil: 'networkidle' })
      const vehicleLink = page.locator('a.z-car-card').first()
      if (await vehicleLink.count()) assert.ok((await vehicleLink.getAttribute('href')).startsWith(prefix + '/fleet/'))
      const selector = page.locator('.z-regional-controls select').first()
      const next = language === 'de' ? 'en' : 'de'
      console.log('Checking ' + language + ' at ' + width)
      await selector.selectOption(next)
      await page.waitForURL(url => url.pathname === (next === 'en' ? '' : '/' + next) + '/fleet')
      await page.waitForLoadState('networkidle')
      assert.equal(new URL(page.url()).searchParams.get('brand'), 'bentley')
      assert.equal(await page.locator('html').getAttribute('lang'), next)
      const prices = page.locator('[data-price-aed]')
      if (await prices.count()) {
        const aed = await prices.first().getAttribute('data-price-aed')
        await page.locator('.z-regional-controls select').nth(1).selectOption('USD')
        assert.equal(await prices.first().getAttribute('data-currency'), 'USD')
        assert.equal(await prices.first().getAttribute('data-price-aed'), aed)
      }
      checks.push({ language, width, switching: true, queryPreserved: true, currency: true })
    }
    await page.goto(base + '/address-sky-view-luxury-car-rental', { waitUntil: 'networkidle' })
    assert.equal(await page.locator('.z-destination-visual').count(), 0)
    await page.screenshot({ path: '.local/location-final-' + width + '.png' })
    await context.close()
  }
  const noJS = await browser.newContext({ javaScriptEnabled: false })
  const page = await noJS.newPage()
  await page.goto(base + '/ar')
  assert.equal(await page.locator('html').getAttribute('lang'), 'ar')
  assert.ok(await page.locator('noscript a[href="/de"]').count())
  await noJS.close()
  await writeFile('.local/language-browser-results.json', JSON.stringify({ checks, errors }, null, 2))
  console.log(JSON.stringify({ checks, errors }, null, 2))
  assert.equal(errors.length, 0)
} finally { await browser.close() }
