import assert from 'node:assert/strict'
import { test } from 'node:test'
import { locales, pickLocale } from './i18n.ts'

test('picks the first supported browser language', () => {
  assert.equal(pickLocale(['ru-RU', 'en-US']), 'ru')
  assert.equal(pickLocale(['en-GB', 'ru']), 'en')
  assert.equal(pickLocale(['de-DE', 'RU', 'en']), 'ru')
})

test('falls back to English', () => {
  assert.equal(pickLocale(['de', 'fr-CA']), 'en')
  assert.equal(pickLocale([]), 'en')
  assert.equal(pickLocale(['constructor']), 'en')
})

test('locales have the same number of fine print sentences, labels, filters and departments', () => {
  const shapeOf = ({ products, filters, shop, start }: (typeof locales)['ru']) => ({
    products: Object.entries(products).map(([id, { finePrint, labels }]) => [id, finePrint.length, labels.length]),
    filters: filters.map(({ options }) => options.length),
    departments: shop.departments.length,
    choices: start.choices.length,
  })
  assert.deepEqual(shapeOf(locales.ru), shapeOf(locales.en))
})
