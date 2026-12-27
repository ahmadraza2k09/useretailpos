import { useState } from 'react'
import type { FormEvent } from 'react'
import { Delete as Backspace, Download, Plus, Share2, Trash2 } from 'lucide-react'
import { Button, Field, Modal, Money, SearchField, download, input, useUI } from './ui'
import type { Popup } from './ui'
import { addCustomer, completeSale, qty, round, saveStock, transact } from './shop'
import type { CartLine } from './shop'

const data = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); return new FormData(e.currentTarget) }
const text = (f: FormData, k: string) => String(f.get(k) ?? '')
const number = (f: FormData, k: string) => text(f, k).trim() === '' ? NaN : Number(text(f, k))

function CustomerPicker({ value, set, optional = false }: { value: string; set: (value: string) => void; optional?: boolean }) {
  const { t, shop, show } = useUI()
  const [search, setSearch] = useState('')
  const list = shop.customers.filter(c => c.id === value || c.name.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()))
  return <div className="grid gap-2">
    <SearchField label={t('Search by customer name')} value={search} onChange={setSearch}/>
    <label className="grid gap-1.5 text-sm font-bold">{t('Customer')}
      <select value={value} onChange={e => set(e.target.value)} className={input}><option value="">{t(optional ? 'No customer' : 'Select a customer')}</option>{list.map(c => <option key={c.id} value={c.id}>{c.name}{c.phone ? ` · ${c.phone}` : ''}</option>)}</select>
    </label>
    {!shop.customers.length ? <Button className="justify-self-start" variant="ghost" onClick={() => show({ kind: 'customer' })}><Plus className="size-4"/>{t('Add Customer')}</Button> : !list.length && <p className="text-sm text-muted">{t('No matching customers')}</p>}
  </div>
}
function CustomerForm() {
  const { t, change, close } = useUI()
  return <form className="grid gap-4" onSubmit={e => { const f = data(e); if (change(s => addCustomer(s, text(f, 'name'), text(f, 'phone')), 'Customer saved.')) close() }}>
    <Field label={t('Name')} name="name" required maxLength={100}/><Field label={t('Phone')} name="phone" type="tel" dir="ltr" maxLength={30}/>
    <Button variant="primary" type="submit">{t('Save customer')}</Button>
  </form>
}
function TransactionForm({ kind, target }: {kind: 'payment' | 'credit'; target?: string}) {
  const { t, change, close } = useUI()
  const [customer, setCustomer] = useState(target ?? '')
  return <form className="grid gap-4" onSubmit={e => { const f = data(e); if (change(s => transact(s, customer, kind, number(f, 'amount'), text(f, 'description').trim()), kind === 'payment' ? 'Payment recorded.' : 'Credit recorded.')) close() }}>
    <CustomerPicker value={customer} set={setCustomer}/>
    <Field label={t('Amount')} name="amount" inputMode="decimal" type="number" step="0.01" min="0.01" required/>
    <Field label={t('Description (optional)')} name="description" maxLength={300}/>
    <Button variant="primary" type="submit">{t(kind === 'payment' ? 'Save payment' : 'Save credit')}</Button>
  </form>
}
function StockForm({ target }: { target?: string }) {
  const { t, shop, change, close } = useUI()
  const item = shop.stock_items.find(i => i.id === target)
  const [name, setName] = useState(item?.name ?? '')
  const [purchase, setPurchase] = useState(String(item?.purchase_price ?? ''))
  const [price, setPrice] = useState(String(item?.sale_price ?? ''))
  const [unit, setUnit] = useState(item?.unit ?? 'piece')
  const [category, setCategory] = useState(item?.category ?? '')
  const [threshold, setThreshold] = useState(String(item?.low_stock_alert ?? 5))
  return <form className="grid gap-4" onSubmit={e => {
    const f = data(e)
    if (change(s => saveStock(s, { name, quantity: number(f, 'quantity'), purchase_price: number(f, 'purchase'), sale_price: number(f, 'sale'), low_stock_alert: number(f, 'alert'), unit, category: category.trim() }, target), 'Stock saved.')) close()
  }}>
    <Field label={t('Name')} name="name" required maxLength={100} value={name} onChange={e => {
      setName(e.target.value)
      if (!target) {
        const existing = shop.stock_items.find(x => x.name.toLocaleLowerCase() === e.target.value.trim().toLocaleLowerCase())
        if (existing) { setPurchase(String(existing.purchase_price)); setPrice(String(existing.sale_price)); setUnit(existing.unit); setCategory(existing.category); setThreshold(String(existing.low_stock_alert)) }
      }
    }}/>
    {!target && <p className="-mt-2 text-sm text-muted">{t('Use an existing item name to add to its quantity.')}</p>}
    <div className="grid grid-cols-2 gap-3">
      <Field label={t('Quantity')} name="quantity" type="number" inputMode="decimal" step="any" min="0" defaultValue={item?.quantity ?? 0} required/>
      <Field label={t('Low-stock threshold')} name="alert" type="number" inputMode="decimal" step="any" min="0" value={threshold} onChange={e => setThreshold(e.target.value)} required/>
      <Field label={t('Purchase price')} name="purchase" type="number" inputMode="decimal" step=".01" min="0" value={purchase} onChange={e => setPurchase(e.target.value)} required/>
      <Field label={t('Sale price')} name="sale" type="number" inputMode="decimal" step=".01" min="0" value={price} onChange={e => setPrice(e.target.value)} required/>
      <Field label={t('Unit')} name="unit" value={unit === 'piece' ? t('piece') : unit} maxLength={30} onChange={e => setUnit(e.target.value === t('piece') ? 'piece' : e.target.value)}/>
      <Field label={t('Category')} name="category" value={category} maxLength={70} onChange={e => setCategory(e.target.value)}/>
    </div>
    <Button type="submit" variant="primary">{t('Save item')}</Button>
  </form>
}
function SaleForm() {
  const { t, shop, change, close, show, notify } = useUI()
  const [search, setSearch] = useState(''), [selected, setSelected] = useState(''), [quantity, setQuantity] = useState('1'), [price, setPrice] = useState('')
  const [cart, setCart] = useState<CartLine[]>([]), [customer, setCustomer] = useState(''), [credit, setCredit] = useState(false)
  const item = shop.stock_items.find(x => x.id === selected)
  const available = item ? qty(item.quantity - cart.filter(x => x.stockId === item.id).reduce((n, x) => n + x.quantity, 0)) : 0
  const results = shop.stock_items.filter(x => x.name.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()))
  function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const q = qty(Number(quantity)), p = Number(price)
    if (!item || !Number.isFinite(q) || !Number.isFinite(p) || !price.trim() || q <= 0 || p < 0) return notify('Enter a valid quantity and price.', true)
    if (q > available) return notify('Not enough stock for this sale.', true)
    setCart(c => [...c, { stockId: item.id, quantity: q, price: p, cost: item.purchase_price }])
    setSelected(''); setSearch(''); setQuantity('1')
  }
  const sum = cart.reduce((n, l) => n + round(l.quantity * l.price), 0)
  const profit = cart.reduce((n, l) => n + round(l.quantity * l.price) - round(l.quantity * l.cost), 0)
  return <div className="grid gap-4">
    <div className="grid gap-2">
      <SearchField label={t('Search items by name')} value={search} onChange={v => { setSearch(v); setSelected('') }}/>
      {!shop.stock_items.length ? <div className="rounded-xl bg-soft p-3 text-sm text-muted">{t('Add an item to start tracking inventory.')} <Button variant="ghost" onClick={() => show({ kind: 'stock' })}>{t('Add Stock')}</Button></div> : !item && <div aria-label={t('Select an item')} className="max-h-36 overflow-y-auto rounded-xl border border-line">
        {results.length ? results.map(x => <button key={x.id} type="button" className="flex min-h-11 w-full cursor-pointer justify-between gap-3 border-b border-line px-3 py-2 text-start text-sm last:border-0 hover:bg-soft" onClick={() => { setSelected(x.id); setSearch(x.name); setPrice(String(x.sale_price)) }}><span className="font-bold">{x.name}</span><span className="text-muted">{x.quantity} {t(x.unit)} · <Money value={x.sale_price}/></span></button>) : <p className="p-3 text-sm text-muted">{t('No matching items')}</p>}
      </div>}
    </div>
    {item && <form className="grid gap-2.5 rounded-xl border border-line bg-soft p-3" onSubmit={add}>
      <p className="text-sm font-bold">{t('Available stock')}: {available} {t(item.unit)} <span className="ms-2 font-normal text-muted">{t('Unit cost')}: <Money value={item.purchase_price}/></span></p>
      <div className="grid grid-cols-2 gap-2"><Field label={t('Quantity')} type="number" step="any" min=".000001" required value={quantity} onChange={e => setQuantity(e.target.value)} inputMode="decimal"/><Field label={t('Unit sale price')} type="number" step=".01" min="0" required value={price} onChange={e => setPrice(e.target.value)} inputMode="decimal"/></div>
      <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm">{t('Line total')}: <strong><Money value={round((Number(quantity) || 0) * (Number(price) || 0))}/></strong></p><Button type="submit"><Plus className="size-4"/>{t('Add to cart')}</Button></div>
    </form>}
    <section aria-label={t('Cart')} className="rounded-xl border border-line p-3">
      <h3 className="font-extrabold">{t('Cart')}</h3>
      {cart.length ? <ul className="divide-y divide-line">{cart.map((l, i) => <li key={i} className="flex items-center gap-2 py-1 text-sm"><span className="min-w-0 flex-1 break-words">{shop.stock_items.find(x => x.id === l.stockId)?.name ?? '—'} × {l.quantity}</span><strong><Money value={round(l.quantity * l.price)}/></strong><Button variant="danger" className="size-11 px-0" aria-label={`${t('Remove')} ${shop.stock_items.find(x => x.id === l.stockId)?.name ?? i + 1}`} onClick={() => setCart(c => c.filter((_, j) => i !== j))}><Trash2 className="size-4"/></Button></li>)}</ul> : <p className="my-2 text-sm text-muted">{t('Your cart is empty.')}</p>}
      <div className="flex flex-wrap justify-between gap-2 border-t border-line pt-2 text-sm"><strong>{t('Total')}: <Money value={sum}/></strong><span className={profit < 0 ? 'text-danger' : 'text-brand'}>{t('Expected profit')}: <strong><Money value={profit}/></strong></span></div>
    </section>
    <div className="grid grid-cols-2 gap-2" role="group" aria-label={t('Sales')}>{[false, true].map(v => <Button key={String(v)} aria-pressed={v === credit} variant={v === credit ? 'primary' : 'neutral'} onClick={() => setCredit(v)}>{t(v ? 'Credit sale' : 'Cash sale')}</Button>)}</div>
    <CustomerPicker value={customer} set={setCustomer} optional={!credit}/>
    <Button variant="primary" disabled={!cart.length} onClick={() => { if (change(s => completeSale(s, cart, customer, credit), 'Sale recorded.')) close() }}>{t('Complete sale')}</Button>
  </div>
}
const calcKeys = ['C', '⌫', '÷', '×', '7', '8', '9', '−', '4', '5', '6', '+', '1', '2', '3', '=', '0', '.']
function CalculatorForm() {
  const { t, tap } = useUI()
  const [value, setValue] = useState('0'), [left, setLeft] = useState<number | null>(null), [op, setOp] = useState(''), [fresh, setFresh] = useState(false), [error, setError] = useState(false)
  const operators: Record<string, (a: number, b: number) => number> = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, '÷': (a, b) => a / b }
  function press(k: string) {
    tap()
    if (k === 'C') { setValue('0'); setOp(''); setLeft(null); setFresh(false); setError(false); return }
    if (k === '⌫') { if (!fresh && !error) setValue(value.slice(0, -1).replace(/^-$|^$/, '0')); return }
    if (k in operators || k === '=') {
      if (error || (k === '=' && (!op || fresh))) return
      let result = Number(value)
      if (op && left !== null && !fresh) result = operators[op](left, result)
      if (!Number.isFinite(result)) { setError(true); setOp(''); setLeft(null); setFresh(true); return }
      result = Number(result.toPrecision(12))
      setValue(String(result)); setOp(k === '=' ? '' : k); setLeft(k === '=' ? null : result); setFresh(true); return
    }
    const base = fresh || error ? '0' : value
    if (k === '.' && base.includes('.')) return
    if (base.length >= 15) return
    setValue(k === '.' ? `${base}.` : base === '0' ? k : `${base}${k}`); setFresh(false); setError(false)
  }
  return <div dir="ltr" onKeyDown={e => {
    const k = ({ '/': '÷', '*': '×', '-': '−', Backspace: '⌫', Delete: 'C' } as Record<string, string>)[e.key] ?? e.key
    if (calcKeys.includes(k)) { e.preventDefault(); press(k) }
  }}>
    <div className="mb-3 min-h-20 break-all rounded-xl bg-orange-soft p-4 text-right text-2xl font-extrabold text-orange-ink" aria-live="polite" tabIndex={0}>{op && <span className="block text-sm">{left} {op}</span>}{error ? t('Cannot divide by zero.') : value}</div>
    <div className="grid grid-cols-4 gap-2">{calcKeys.map(k => <Button key={k} className={k === '0' ? 'col-span-2' : ''} variant={k === '=' ? 'primary' : 'neutral'} aria-label={k === 'C' ? t('Clear') : k === '⌫' ? t('Backspace') : undefined} onClick={() => press(k)}>{k === '⌫' ? <Backspace className="size-5"/> : k}</Button>)}</div>
  </div>
}
export default function Forms({ popup }: { popup: Popup }) {
  const { t, close, notify, today } = useUI()
  if (popup.kind === 'confirm') return <Modal title={t(popup.title)}><p className="text-sm text-muted">{t(popup.message)}</p><div className="mt-5 flex flex-wrap justify-end gap-2"><Button onClick={close}>{t('Cancel')}</Button><Button variant={popup.destructive ? 'danger' : 'primary'} onClick={() => { if (popup.action()) close() }}>{t(popup.label ?? 'Confirm')}</Button></div></Modal>
  if (popup.kind === 'share') return <Modal title={t('Export / Share')}><pre dir="auto" className="max-h-72 overflow-auto rounded-xl bg-soft p-3 text-sm wrap-break-word whitespace-pre-wrap">{popup.text}</pre><div className="mt-4 flex flex-wrap gap-2">
    <Button variant="primary" onClick={() => { download(`shopkeeper-${today}.txt`, popup.text); notify('Summary downloaded.') }}><Download className="size-4"/>{t('Download summary')}</Button>
    {typeof navigator.share === 'function' && <Button onClick={() => { void navigator.share({ text: popup.text }).catch(e => { if (e.name !== 'AbortError') { download(`shopkeeper-${today}.txt`, popup.text); notify('Summary downloaded.') } }) }}><Share2 className="size-4"/>{t('Share summary')}</Button>}
  </div></Modal>
  const title = { sale: 'Add Sale', stock: popup.target ? 'Edit Stock' : 'Add Stock', customer: 'Add Customer', credit: 'Add Credit', payment: 'Receive Payment', calculator: 'Calculator', install: 'Install Shopkeeper' }[popup.kind]
  return <Modal title={t(title)}>
    {popup.kind === 'sale' ? <SaleForm/> : popup.kind === 'stock' ? <StockForm target={popup.target}/> : popup.kind === 'customer' ? <CustomerForm/> : popup.kind === 'payment' || popup.kind === 'credit' ? <TransactionForm kind={popup.kind} target={popup.target}/> : popup.kind === 'calculator' ? <CalculatorForm/> : <p className="text-sm text-muted">{t('Open the published app in your browser and use Install app or Add to Home Screen in the browser menu.')}</p>}
  </Modal>
}
