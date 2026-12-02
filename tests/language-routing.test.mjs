import test from 'node:test'
import assert from 'node:assert/strict'
import { moduleURL } from './load-module.mjs'
const { languagePath, splitLanguagePath, seoLanguages } = await import(await moduleURL('src/lib/language-routing.ts'))

test('language switching preserves the page, query and fragment without nesting prefixes', () => {
  assert.equal(languagePath('/fleet/bentley/continental?colour=black#rates', 'ar'), '/ar/fleet/bentley/continental?colour=black#rates')
  assert.equal(languagePath('/ar/fleet?brand=bentley', 'de'), '/de/fleet?brand=bentley')
  assert.equal(languagePath('/ru', 'en'), '/')
  assert.equal(languagePath('/ar?event=test', 'de'), '/de/?event=test')
  assert.deepEqual(splitLanguagePath('/arizona'), { language: 'en', path: '/arizona' })
})

test('external links, API endpoints, private admin paths and assets are not localized', () => {
  for (const href of ['https://wa.me/971545974005', '//example.com', '#cars', '/api/availability?start=2026-12-20', '/admin', '/fleet/car.webp', '/locales/de.json'])
    assert.equal(languagePath(href, 'ar'), href)
  assert.equal(languagePath('/ar/admin', 'ru'), '/admin')
  assert.equal(languagePath('/fleet', 'unknown'), '/fleet')
})

test('all eleven selectable languages have stable, reversible public routes', () => {
  assert.equal(seoLanguages.length, 11)
  for (const language of seoLanguages) {
    const url = languagePath('/fleet?brand=bentley#cars', language)
    assert.equal(splitLanguagePath(url).language, language)
    assert.equal(languagePath(url, 'en'), '/fleet?brand=bentley#cars')
  }
})
