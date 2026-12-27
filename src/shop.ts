export interface Customer { id: string; name: string; phone: string; total_credit: number; total_paid: number; balance_due: number; last_transaction_date: string; notes: string }
export interface StockItem { id: string; name: string; quantity: number; purchase_price: number; sale_price: number; low_stock_alert: number; unit: string; category: string }
export interface Sale { id: string; item_name: string; stock_item_id: string; quantity: number; sale_price: number; cost_price: number; profit: number; date: string; customer_id: string; is_credit: boolean }
export interface Transaction { id: string; customer_id: string; customer_name: string; type: 'credit' | 'payment'; amount: number; description: string; date: string }
export interface ShopSettings { shop_name: string; owner_name: string; phone: string; language: 'en' | 'ur'; dark_mode: 'auto' | 'light' | 'dark'; large_text: boolean; sound_enabled: boolean; vibration_enabled: boolean; reminders_enabled: boolean; last_backup_date: string }
export interface StockMovement { id: string; stock_item_id: string; item_name: string; type: 'in' | 'out'; quantity: number; price_per_unit: number; total_amount: number; date: string; sale_id: string; notes: string }
export interface DailyClosing { id: string; date: string; total_sales: number; total_profit: number; total_credit_given: number; total_payments_received: number; cash_in_hand: number; expected_cash: number; notes: string; is_closed: boolean }
export interface Shop { version: 1; customers: Customer[]; stock_items: StockItem[]; sales: Sale[]; transactions: Transaction[]; stock_movements: StockMovement[]; daily_closings: DailyClosing[]; settings: ShopSettings }
export const storageKey = 'shopkeeper.v1'
export const defaults: ShopSettings = { shop_name: 'My Shop', owner_name: '', phone: '', language: 'en', dark_mode: 'auto', large_text: false, sound_enabled: false, vibration_enabled: true, reminders_enabled: true, last_backup_date: '' }
export const emptyShop = (): Shop => ({ version: 1, customers: [], stock_items: [], sales: [], transactions: [], stock_movements: [], daily_closings: [], settings: { ...defaults } })
export const money = (value: number) => `Rs ${new Intl.NumberFormat('en-PK', { maximumFractionDigits: 2 }).format(value)}`
export const round = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100
export const qty = (value: number) => Number(value.toFixed(6))
export const id = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
export const stamp = () => new Date().toISOString()
export const dayKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
export const localDay = (date: string) => date.length === 10 ? date : dayKey(new Date(date))
export const dayDate = (date: string) => new Date(`${date}T12:00:00`)
export const isLow = (item: StockItem) => item.quantity <= item.low_stock_alert
export const newest = <T extends {date: string}>(items: T[]) => [...items].reverse().sort((a, b) => b.date.localeCompare(a.date))
export type Period = 'Day' | 'Week' | 'Month'
export function shift(date: string, period: Period, step: number) {
  const d = dayDate(date)
  if (period === 'Month') d.setMonth(d.getMonth() + step, 1)
  else d.setDate(d.getDate() + step * (period === 'Week' ? 7 : 1))
  return dayKey(d)
}
export function range(date: string, period: Period): [string, string] {
  const d = dayDate(date)
  if (period === 'Week') d.setDate(d.getDate() - (d.getDay() + 6) % 7)
  if (period === 'Month') d.setDate(1)
  const start = dayKey(d)
  if (period === 'Week') d.setDate(d.getDate() + 6)
  if (period === 'Month') d.setMonth(d.getMonth() + 1, 0)
  return [start, dayKey(d)]
}
export function totals(shop: Shop, start: string, end = start) {
  const within = (row: {date: string}) => { const d = localDay(row.date); return d >= start && d <= end }
  const sales = shop.sales.filter(within), transactions = shop.transactions.filter(within)
  const sum = <T>(rows: T[], value: (row: T) => number) => round(rows.reduce((acc, row) => acc + value(row), 0))
  const total_payments_received = sum(transactions.filter(x => x.type === 'payment'), x => x.amount)
  return { sales, transactions, total_sales: sum(sales, x => x.sale_price), total_profit: sum(sales, x => x.profit),
    total_credit_given: sum(transactions.filter(x => x.type === 'credit'), x => x.amount), total_payments_received,
    expected_cash: round(sum(sales.filter(x => !x.is_credit), x => x.sale_price) + total_payments_received) }
}
const numeric = (value: number) => typeof value === 'number' && Number.isFinite(value)
const nonnegative = (value: number) => numeric(value) && value >= 0
const positive = (value: number) => numeric(value) && value > 0
const key = (name: string) => name.trim().toLocaleLowerCase()
export function addCustomer(shop: Shop, name: string, phone: string) {
  if (!name.trim()) throw Error('Enter a name.')
  return { ...shop, customers: [...shop.customers, { id: id(), name: name.trim(), phone: phone.trim(), total_credit: 0, total_paid: 0, balance_due: 0, last_transaction_date: '', notes: '' }] }
}
export function transact(shop: Shop, customerId: string, type: Transaction['type'], amount: number, description: string, date = stamp()) {
  amount = round(amount)
  if (!positive(amount)) throw Error('Enter an amount greater than zero.')
  const customer = shop.customers.find(x => x.id === customerId)
  if (!customer) throw Error('Select a customer.')
  const total_credit = round(customer.total_credit + (type === 'credit' ? amount : 0))
  const total_paid = round(customer.total_paid + (type === 'payment' ? amount : 0))
  return { ...shop, customers: shop.customers.map(x => x.id === customerId ? { ...x, total_credit, total_paid, balance_due: round(total_credit - total_paid), last_transaction_date: date } : x),
    transactions: [...shop.transactions, { id: id(), customer_id: customerId, customer_name: customer.name, type, amount, description, date }] }
}
export function saveStock(shop: Shop, input: Omit<StockItem, 'id'>, editId?: string, date = stamp()) {
  const name = input.name.trim()
  if (!name) throw Error('Enter a name.')
  if (![input.quantity, input.purchase_price, input.sale_price, input.low_stock_alert].every(nonnegative)) throw Error('Enter valid non-negative numbers.')
  const named = shop.stock_items.find(x => key(x.name) === key(name) && x.id !== editId)
  if (editId && named) throw Error('An item already has this name.')
  const current = editId ? shop.stock_items.find(x => x.id === editId) : named
  if (editId && !current) throw Error('This item no longer exists.')
  const item = { ...input, name, unit: input.unit.trim() || 'piece', id: current?.id ?? id(), quantity: qty(input.quantity + (!editId ? current?.quantity ?? 0 : 0)) }
  const delta = qty(item.quantity - (current?.quantity ?? 0))
  const movement: StockMovement = { id: id(), stock_item_id: item.id, item_name: name, type: delta < 0 ? 'out' : 'in', quantity: Math.abs(delta), price_per_unit: item.purchase_price, total_amount: round(Math.abs(delta) * item.purchase_price), date, sale_id: '', notes: '' }
  return { ...shop, stock_items: current ? shop.stock_items.map(x => x.id === item.id ? item : x) : [...shop.stock_items, item], stock_movements: delta ? [...shop.stock_movements, movement] : shop.stock_movements }
}
export interface CartLine { stockId: string; quantity: number; price: number; cost: number }
export function completeSale(shop: Shop, cart: CartLine[], customerId: string, credit: boolean, date = stamp()) {
  if (!cart.length) throw Error('Add at least one item to the cart.')
  if ((credit || customerId) && !shop.customers.some(x => x.id === customerId)) throw Error('Select a customer.')
  const stock = shop.stock_items.map(x => ({ ...x }))
  const movements: StockMovement[] = []
  const sales: Sale[] = cart.map(line => {
    const item = stock.find(x => x.id === line.stockId)
    if (!positive(line.quantity) || !nonnegative(line.price) || !nonnegative(line.cost)) throw Error('Enter a valid quantity and price.')
    if (!item || qty(item.quantity - line.quantity) < 0) throw Error('Not enough stock for this sale.')
    item.quantity = qty(item.quantity - line.quantity)
    const sale_price = round(line.quantity * line.price), cost_price = round(line.quantity * line.cost)
    const sale = { id: id(), item_name: item.name, stock_item_id: item.id, quantity: line.quantity, sale_price, cost_price, profit: round(sale_price - cost_price), date, customer_id: customerId, is_credit: credit }
    movements.push({ id: id(), stock_item_id: item.id, item_name: item.name, type: 'out', quantity: line.quantity, price_per_unit: line.price, total_amount: sale_price, date, sale_id: sale.id, notes: '' })
    return sale
  })
  let next = { ...shop, stock_items: stock, sales: [...shop.sales, ...sales], stock_movements: [...shop.stock_movements, ...movements] }
  if (credit) next = transact(next, customerId, 'credit', sales.reduce((n, s) => n + s.sale_price, 0), sales.map(s => `${s.item_name} × ${s.quantity}`).join(', '), date)
  return next
}
export function closeDay(shop: Shop, date: string, actual: number, notes: string) {
  if (shop.daily_closings.some(x => x.date === date && x.is_closed)) throw Error('This day is already closed.')
  if (!nonnegative(actual)) throw Error('Enter valid non-negative numbers.')
  const { sales: _sales, transactions: _transactions, ...summary } = totals(shop, date)
  return { ...shop, daily_closings: [...shop.daily_closings, { ...summary, id: id(), date, cash_in_hand: round(actual), notes, is_closed: true }] }
}

const isObject = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x)
const fields = (text: string, amounts = '', signed = '') => (row: Record<string, unknown>) =>
  text.split(' ').filter(Boolean).every(k => typeof row[k] === 'string') &&
  amounts.split(' ').filter(Boolean).every(k => typeof row[k] === 'number' && nonnegative(row[k])) &&
  signed.split(' ').filter(Boolean).every(k => typeof row[k] === 'number' && numeric(row[k]))
const builders = {
  customers: (r: Record<string, unknown>) => ({ phone: '', notes: '', last_transaction_date: '', total_credit: 0, total_paid: 0, ...r }),
  stock_items: (r: Record<string, unknown>) => ({ category: '', unit: 'piece', quantity: 0, low_stock_alert: 5, ...r }),
  sales: (r: Record<string, unknown>) => ({ customer_id: '', is_credit: false, ...r }),
  transactions: (r: Record<string, unknown>) => ({ description: '', ...r }),
  stock_movements: (r: Record<string, unknown>) => ({ sale_id: '', notes: '', ...r }),
  daily_closings: (r: Record<string, unknown>) => ({ notes: '', expected_cash: r.cash_in_hand, ...r }),
}
const validators = {
  customers: fields('id name phone notes last_transaction_date', 'total_credit total_paid'),
  stock_items: fields('id name unit category', 'quantity purchase_price sale_price low_stock_alert'),
  sales: (r: Record<string, unknown>) => fields('id item_name stock_item_id date customer_id', 'quantity sale_price cost_price', 'profit')(r) && typeof r.is_credit === 'boolean',
  transactions: (r: Record<string, unknown>) => fields('id customer_id customer_name description date', 'amount')(r) && (r.type === 'payment' || r.type === 'credit'),
  stock_movements: (r: Record<string, unknown>) => fields('id stock_item_id item_name date sale_id notes', 'quantity price_per_unit total_amount')(r) && (r.type === 'in' || r.type === 'out'),
  daily_closings: (r: Record<string, unknown>) => fields('id date notes', 'total_sales total_credit_given total_payments_received cash_in_hand expected_cash', 'total_profit')(r) && typeof r.is_closed === 'boolean' && typeof r.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.date),
}
export function parseShop(raw: unknown, strict = false): Shop {
  if (!isObject(raw) || (raw.version !== undefined && raw.version !== 1)) throw Error('Invalid backup file.')
  const result = emptyShop()
  for (const k of Object.keys(builders) as (keyof typeof builders)[]) {
    const rows = raw[k]
    if (!Array.isArray(rows)) { if (strict || rows !== undefined) throw Error('Invalid backup file.'); continue }
    const seen = new Set<unknown>(), closingDates = new Set<unknown>()
    const normalized = rows.map(row => {
      if (!isObject(row)) throw Error('Invalid backup file.')
      const r: Record<string, unknown> = builders[k](row)
      if (!validators[k](r) || typeof r.id !== 'string' || !r.id.trim() || seen.has(r.id) ||
        ('name' in r && (typeof r.name !== 'string' || !r.name.trim())) ||
        ('date' in r && (typeof r.date !== 'string' || !Number.isFinite(Date.parse(r.date)))) ||
        (k === 'daily_closings' && closingDates.has(r.date))) throw Error('Invalid backup file.')
      seen.add(r.id)
      if (k === 'daily_closings') closingDates.add(r.date)
      if (k === 'customers') r.balance_due = round(Number(r.total_credit) - Number(r.total_paid))
      if (k === 'sales') r.profit = round(Number(r.sale_price) - Number(r.cost_price))
      return r
    })
    Object.assign(result, { [k]: normalized })
  }
  if (strict && !isObject(raw.settings)) throw Error('Invalid backup file.')
  if (isObject(raw.settings)) {
    for (const [k, v] of Object.entries(defaults)) {
      const value = raw.settings[k]
      if (value === undefined) continue
      if (typeof value !== typeof v || (k === 'language' && !['en', 'ur'].includes(String(value))) ||
        (k === 'dark_mode' && !['auto', 'light', 'dark'].includes(String(value)))) throw Error('Invalid backup file.')
      Object.assign(result.settings, { [k]: value })
    }
    result.settings.shop_name = result.settings.shop_name.trim() || defaults.shop_name
  }
  return result
}
export const backup = (shop: Shop) => JSON.stringify(shop, null, 2)
export const readStored = (storage: Pick<Storage, 'getItem'>) => {
  const raw = storage.getItem(storageKey)
  return raw ? parseShop(JSON.parse(raw)) : emptyShop()
}
export const writeStored = (storage: Pick<Storage, 'setItem'>, shop: Shop) => storage.setItem(storageKey, backup(shop))
