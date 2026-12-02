import test from 'node:test'
import assert from 'node:assert/strict'
import { moduleURL } from './load-module.mjs'
const { regionalNumber } = await import(await moduleURL('src/lib/regional-number.ts'))
test('regional prices have deterministic grouping, decimal separators and rounding', () => {
  assert.equal(regionalNumber(1234.5, 'en'), '1,234.5')
  assert.equal(regionalNumber(1234.5, 'de'), '1.234,5')
  assert.equal(regionalNumber(1234.5, 'fr'), '1\u00a0234,5')
  for (const language of ['az', 'ka']) assert.equal(regionalNumber(95.03, language), '95,03')
  assert.equal(regionalNumber(1.005, 'en'), '1.01')
  assert.equal(regionalNumber(1000, 'ar'), '1,000')
})
