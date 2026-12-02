import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { moduleURL } from './load-module.mjs'
const { seoLanguages } = await import(await moduleURL('src/lib/language-routing.ts'))
const metadata = JSON.parse(await readFile('data/seo-metadata.json', 'utf8'))

test('all current public pages have unique, complete metadata in every supported language', () => {
  const pages = Object.entries(metadata).filter(([pathname]) => pathname !== '/book')
  assert.equal(pages.length, 393)
  for (const language of seoLanguages) {
    const titles = new Set(), descriptions = new Set()
    for (const [pathname, entries] of pages) {
      const { title, description } = entries[language] || {}
      assert.ok(typeof title === 'string' && title.trim().length > 0 && title.length <= 60, language + ' title: ' + pathname)
      assert.ok(typeof description === 'string' && description.trim().length > 0 && description.length <= 160, language + ' description: ' + pathname)
      assert.ok(!titles.has(title), language + ' duplicate title: ' + pathname)
      assert.ok(!descriptions.has(description), language + ' duplicate description: ' + pathname)
      titles.add(title)
      descriptions.add(description)
    }
  }
})
