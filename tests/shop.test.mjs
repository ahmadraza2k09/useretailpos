import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import vm from 'node:vm'
import { addCustomer, backup, closeDay, completeSale, emptyShop, isLow, parseShop, range, readStored, saveStock, totals, transact, writeStored } from '../src/shop.ts'
import { translator } from '../src/i18n.ts'

const date = '2026-07-21', time = `${date}T12:00:00`
test('cash and credit sales, stock movements, payments, period totals and closing reconcile', () => {
  const input = { name: 'Test item', quantity: 7, purchase_price: 30, sale_price: 50, low_stock_alert: 5, unit: 'piece', category: '' }
  let shop = addCustomer(saveStock(emptyShop(), input, undefined, time), 'Test customer', '')
  const stockId = shop.stock_items[0].id, customerId = shop.customers[0].id
  const line = { stockId, quantity: 2, price: 50, cost: 30 }
  shop = completeSale(shop, [line], '', false, time)
  assert.equal(shop.stock_items[0].quantity, 5)
  assert.equal(isLow(shop.stock_items[0]), true)
  assert.equal(shop.stock_movements[1].type, 'out')
  assert.equal(shop.stock_movements[1].sale_id, shop.sales[0].id)
  assert.equal(shop.sales[0].profit, 40)
  assert.throws(() => completeSale(shop, [line, line, line], '', false, time), /Not enough stock/)
  shop = completeSale(shop, [line, { ...line, quantity: 1 }], customerId, true, time)
  assert.equal(shop.customers[0].balance_due, 150)
  assert.equal(shop.transactions[0].type, 'credit')
  shop = transact(shop, customerId, 'payment', 25, 'Test payment', time)
  shop = transact(shop, customerId, 'credit', 15, '', time)
  assert.equal(shop.transactions[1].type, 'payment')
  assert.equal(shop.customers[0].balance_due, 140)
  assert.throws(() => transact(shop, customerId, 'payment', 0, '', time), /greater than zero/)
  shop = saveStock(shop, { ...input, quantity: 4 }, undefined, time)
  assert.equal(shop.stock_items.length, 1)
  assert.equal(shop.stock_items[0].quantity, 6)
  assert.equal(shop.stock_movements.at(-1).type, 'in')
  assert.equal(isLow(shop.stock_items[0]), false)
  for (const period of ['Day', 'Week', 'Month']) {
    const sum = totals(shop, ...range(date, period))
    assert.deepEqual([sum.total_sales, sum.total_profit, sum.total_credit_given, sum.total_payments_received, sum.expected_cash], [250, 100, 165, 25, 125])
  }
  assert.equal(totals(shop, '2026-07-20').total_sales, 0)
  shop = closeDay(shop, date, 120, 'Counted')
  assert.equal(shop.daily_closings[0].cash_in_hand, 120)
  assert.equal(shop.daily_closings[0].expected_cash, 125)
  assert.throws(() => closeDay(shop, date, 125, ''), /already closed/)
  assert.deepEqual(parseShop(JSON.parse(backup(shop)), true), shop)
})

test('preferences persist and invalid backups are rejected', () => {
  const shop = emptyShop()
  Object.assign(shop.settings, { language: 'ur', dark_mode: 'dark', large_text: true, sound_enabled: true, vibration_enabled: false, reminders_enabled: false })
  const map = new Map()
  const storage = { getItem: key => map.get(key), setItem: (key, value) => map.set(key, value) }
  writeStored(storage, shop)
  assert.deepEqual(readStored(storage), shop)
  assert.notEqual(translator('ur')('Add Sale'), 'Add Sale')
  for (const invalid of [null, {}, { ...shop, version: 2 }, { ...shop, sales: [{}] }, { ...shop, settings: { language: 'bad' } }]) assert.throws(() => parseShop(invalid, true), /Invalid backup/)
  assert.deepEqual(parseShop({ customers: [], stock_items: [] }), emptyShop())
})

test('production PWA can cache its shell and return it for an offline deep link', async () => {
  const manifest = JSON.parse(await readFile('dist/manifest.webmanifest', 'utf8'))
  assert.equal(manifest.display, 'standalone')
  for (const { src, sizes } of manifest.icons) {
    const png = await readFile(`dist/${src}`)
    assert.equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, sizes)
  }
  const worker = await readFile('dist/sw.js', 'utf8'), registered = {}, files = new Map()
  const scope = 'https://shop.test/'
  const cache = {
    addAll: async requests => { for (const r of requests) files.set(r.url, await readFile(`dist/${new URL(r.url).pathname.slice(1)}`)) },
    match: async request => files.get(typeof request === 'string' ? request : request.url),
  }
  vm.runInNewContext(worker, { URL, Request, fetch: () => { throw Error('offline') }, caches: { open: async () => cache }, self: { registration: { scope }, skipWaiting() {}, addEventListener: (name, callback) => { registered[name] = callback } } })
  let install, response
  registered.install({ waitUntil: p => { install = p } })
  await install
  assert.ok([...files.keys()].some(k => /\/assets\/.+\.js$/.test(k)))
  assert.ok([...files.keys()].some(k => /\/assets\/.+\.css$/.test(k)))
  registered.fetch({ request: { method: 'GET', mode: 'navigate', url: `${scope}stock` }, respondWith: p => { response = p } })
  assert.match(String(await response), /Shopkeeper/)
})
