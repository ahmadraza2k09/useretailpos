import { useState } from 'react'
import { BarChart3, BookOpen, CalendarCheck2, ChevronLeft, ChevronRight, CircleAlert, Download, Edit3, MessageCircle, Package, Plus, ReceiptText, Share2, TrendingUp, Upload, Wallet } from 'lucide-react'
import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { SaleRows } from './Home'
import { backup, closeDay, isLow, localDay, money, newest, parseShop, range, round, shift, stamp, totals } from './shop'
import type { Period, ShopSettings } from './shop'
import { Button, DateText, Empty, Field, Heading, IconBox, Metric, Money, SearchField, card, download, formatDate, input, useUI, whatsapp } from './ui'

export function Khata() {
  const { shop, t, show, go } = useUI()
  const [query, setQuery] = useState('')
  const customers = shop.customers.filter(c => c.name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()))
  const unpaid = shop.customers.filter(c => c.balance_due > 0)
  return <>
    <Heading title={t('Khata')} description={t('Track customer credit and payments.')} action={<Button variant="primary" onClick={() => show({ kind: 'customer' })}><Plus className="size-5"/>{t('Add Customer')}</Button>}/>
    <div className="mb-4 grid gap-3 sm:grid-cols-2"><Metric label={t('Outstanding udhaar')} value={unpaid.reduce((n, c) => n + c.balance_due, 0)} icon={Wallet} tone={unpaid.length ? 'red' : 'green'}/><Metric label={t('Customers with a balance')} value={unpaid.length} icon={BookOpen} amount={false}/></div>
    <div className="mb-4"><SearchField label={t('Search by customer name')} value={query} onChange={setQuery}/></div>
    {customers.length ? <ul className="grid gap-3 md:grid-cols-2">{customers.map(c => <li key={c.id} className={`${card} flex flex-wrap items-center justify-between gap-2 p-3 sm:p-4`}>
      <button onClick={() => go(`/customer/${encodeURIComponent(c.id)}`)} className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-lg text-start hover:text-brand">
        <IconBox icon={BookOpen}/><span className="min-w-0"><strong className="block break-words">{c.name}</strong><span className="block text-sm text-muted"><bdi dir="ltr">{c.phone || '—'}</bdi></span><span className="block text-sm text-muted">{t('Last transaction')}: <DateText date={c.last_transaction_date}/></span></span>
      </button>
      <div className="grid justify-items-end gap-1"><strong className={c.balance_due > 0 ? 'text-danger' : 'text-brand'}><Money value={c.balance_due}/></strong><Button onClick={() => show({ kind: 'payment', target: c.id })}>{t('Receive Payment')}</Button></div>
    </li>)}</ul> : <div className={card}><Empty icon={BookOpen} title={t(shop.customers.length ? 'No matching customers' : 'No customers yet')} note={!shop.customers.length ? t('Add a customer to start their khata.') : undefined}/></div>}
  </>
}

export function CustomerDetails({ customerId }: { customerId: string }) {
  const ui = useUI()
  const { shop, t, name, show, go, change } = ui
  const customer = shop.customers.find(c => c.id === customerId)
  if (!customer) return <Heading title={t('Customer not found')} back="/khata"/>
  const log = newest(shop.transactions.filter(x => x.customer_id === customer.id))
  const share = () => whatsapp(ui, [name, customer.name, `${t('Balance due')}: ${money(customer.balance_due)}`, '', t('Transaction history'),
    ...(log.length ? log.map(x => `${formatDate(localDay(x.date), shop.settings.language)} · ${t(x.type === 'credit' ? 'Credit' : 'Payment')} · ${money(x.amount)}${x.description ? ` · ${x.description}` : ''}`) : [t('No transactions yet')])].join('\n'), customer.phone)
  return <>
    <Heading title={customer.name} description={customer.phone} back="/khata"/>
    <div className="mb-4 grid gap-3 sm:grid-cols-3">{[
      ['Total credit', customer.total_credit, 'red'], ['Total paid', customer.total_paid, 'green'], ['Balance due', customer.balance_due, customer.balance_due > 0 ? 'red' : 'green'],
    ].map(([label, amount, tone]) => <Metric key={label} label={t(String(label))} value={Number(amount)} icon={Wallet} tone={tone === 'red' ? 'red' : 'green'}/>)}</div>
    <div className="mb-5 flex flex-wrap gap-2">
      <Button variant="primary" onClick={() => show({ kind: 'credit', target: customer.id })}><Plus className="size-4"/>{t('Add Credit')}</Button>
      <Button onClick={() => show({ kind: 'payment', target: customer.id })}>{t('Receive Payment')}</Button>
      <Button onClick={share}><MessageCircle className="size-4"/>{t('WhatsApp Share')}</Button>
      <Button variant="danger" onClick={() => show({ kind: 'confirm', title: 'Delete Customer', message: 'This removes the customer from Khata. Their past transactions and sales remain in reports.', destructive: true, label: 'Delete', action: () => {
        const ok = change(s => ({ ...s, customers: s.customers.filter(c => c.id !== customer.id) }), 'Customer deleted.')
        if (ok) go('/khata')
        return ok
      } })}>{t('Delete Customer')}</Button>
    </div>
    <section className={card}><h2 className="border-b border-line p-4 text-lg font-extrabold">{t('Transaction history')}</h2>
      {log.length ? <ul className="divide-y divide-line">{log.map(x => <li className="flex items-start justify-between gap-3 p-4 text-sm" key={x.id}><div className="min-w-0"><strong className={x.type === 'credit' ? 'text-danger' : 'text-brand'}>{t(x.type === 'credit' ? 'Credit' : 'Payment')}</strong>{x.description && <p className="break-words">{x.description}</p>}<p className="text-muted"><DateText date={localDay(x.date)}/></p></div><strong className={x.type === 'credit' ? 'text-danger' : 'text-brand'}><Money value={x.amount}/></strong></li>)}</ul> : <Empty icon={ReceiptText} title={t('No transactions yet')}/>}
    </section>
  </>
}

export function Stock() {
  const { shop, t, show, change } = useUI()
  const [query, setQuery] = useState(''), [onlyLow, setOnlyLow] = useState(false)
  const low = shop.stock_items.filter(isLow)
  const items = (onlyLow ? low : shop.stock_items).filter(x => `${x.name} ${x.category}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()))
  return <>
    <Heading title={t('Stock')} description={t('Manage the goods on your shelves.')} action={<Button variant="primary" onClick={() => show({ kind: 'stock' })}><Plus className="size-5"/>{t('Add Stock')}</Button>}/>
    <div className="mb-4 grid gap-3 sm:grid-cols-3"><Metric label={t('Total items')} value={shop.stock_items.length} amount={false} icon={Package} tone="purple"/><Metric label={t('Low stock')} value={low.length} amount={false} icon={CircleAlert} tone="orange"/><Metric label={t('Inventory value')} value={round(shop.stock_items.reduce((n, x) => n + x.quantity * x.purchase_price, 0))} icon={Wallet}/></div>
    <div className="mb-4 flex flex-wrap gap-2"><SearchField label={t('Search stock')} value={query} onChange={setQuery}/><div className="flex gap-2">{[false, true].map(b => <Button key={String(b)} aria-pressed={onlyLow === b} variant={onlyLow === b ? 'primary' : 'neutral'} onClick={() => setOnlyLow(b)}>{t(b ? 'Low stock' : 'All')}</Button>)}</div></div>
    {items.length ? <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{items.map(x => <li key={x.id} className={`${card} flex min-w-0 flex-col gap-3 p-4`}>
      <div className="flex items-start gap-3"><IconBox icon={Package} tone="purple"/><div className="min-w-0"><h2 className="break-words font-extrabold">{x.name}</h2><p className="break-words text-sm text-muted">{x.category || t('Uncategorized')}</p></div></div>
      <div className="flex flex-wrap items-center gap-2"><strong>{x.quantity} {t(x.unit)}</strong>{isLow(x) && <span className="rounded-full bg-orange-soft px-2 py-1 text-xs font-bold text-orange-ink">{t('Low stock')}</span>}</div>
      <div className="grid gap-2 border-t border-line pt-3 text-sm sm:grid-cols-2"><div>{t('Purchase price')}<strong className="block"><Money value={x.purchase_price}/></strong></div><div>{t('Sale price')}<strong className="block"><Money value={x.sale_price}/></strong></div></div>
      <div className="mt-auto flex flex-wrap gap-2">
        <Button onClick={() => show({ kind: 'stock', target: x.id })}><Edit3 className="size-4"/>{t('Edit Stock')}</Button>
        <Button variant="danger" onClick={() => show({ kind: 'confirm', title: 'Delete Item', message: 'This removes the item from inventory. Past sales and stock movements remain saved.', destructive: true, label: 'Delete', action: () => change(s => ({ ...s, stock_items: s.stock_items.filter(i => i.id !== x.id) }), 'Item deleted.') })}>{t('Delete')}</Button>
      </div>
    </li>)}</ul> : <div className={card}><Empty icon={Package} title={t(shop.stock_items.length ? 'No matching items' : 'No stock yet')} note={!shop.stock_items.length ? t('Add an item to start tracking inventory.') : undefined}/></div>}
    {!!shop.stock_movements.length && <details className={`${card} mt-5 px-4`}><summary className="min-h-11 cursor-pointer py-3 font-extrabold">{t('Stock movements')}</summary>
      <ul className="divide-y divide-line">{newest(shop.stock_movements).map(m => <li key={m.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm"><span><strong>{m.item_name}</strong> · {t(m.type === 'in' ? 'Stock in' : 'Stock out')} · {m.quantity}</span><span><Money value={m.total_amount}/> · <DateText date={localDay(m.date)}/></span></li>)}</ul>
    </details>}
  </>
}

function usePeriod() {
  const { today } = useUI()
  const [date, setDate] = useState<string | null>(null), [period, setPeriod] = useState<Period>('Day')
  const selected = date ?? today
  const [start, end] = range(selected, period)
  return { period, setPeriod, selected, start, end, move: (step: number) => setDate(shift(selected, period, step)) }
}
function PeriodControls({ state, report = false }: { state: ReturnType<typeof usePeriod>; report?: boolean }) {
  const { t } = useUI()
  return <div className={`${card} mb-4 flex flex-wrap items-center justify-between gap-2 p-2 sm:p-3`}>
    <div className="flex flex-wrap gap-1">{(['Day', 'Week', 'Month'] as const).map((p, i) => <Button key={p} variant={state.period === p ? 'primary' : 'ghost'} aria-pressed={state.period === p} onClick={() => state.setPeriod(p)}>{t(report ? ['Daily', 'Weekly', 'Monthly'][i] : p)}</Button>)}</div>
    <div className="flex flex-wrap items-center gap-2"><Button aria-label={t('Previous period')} className="size-11 px-0" onClick={() => state.move(-1)}><ChevronLeft className="size-5 rtl:rotate-180"/></Button><span className="text-center text-sm font-bold"><DateText date={state.start}/>{state.start !== state.end && <> – <DateText date={state.end}/></>}</span><Button aria-label={t('Next period')} className="size-11 px-0" onClick={() => state.move(1)}><ChevronRight className="size-5 rtl:rotate-180"/></Button></div>
  </div>
}
export function Sales() {
  const { t, shop, show } = useUI()
  const state = usePeriod(), sum = totals(shop, state.start, state.end)
  const groups = new Map<string, typeof sum.sales>()
  newest(sum.sales).forEach(s => { const date = localDay(s.date); groups.set(date, [...(groups.get(date) ?? []), s]) })
  return <>
    <Heading title={t('Sales')} description={t('Review and record shop sales.')} action={<Button variant="primary" onClick={() => show({ kind: 'sale' })}><Plus className="size-5"/>{t('Add Sale')}</Button>}/>
    <PeriodControls state={state}/>
    <div className="mb-4 grid gap-3 sm:grid-cols-2"><Metric label={t('Total sales')} value={sum.total_sales} icon={ReceiptText}/><Metric label={t('Total profit')} value={sum.total_profit} icon={TrendingUp} tone={sum.total_profit < 0 ? 'red' : 'green'}/></div>
    {groups.size ? <div className="grid gap-4">{Array.from(groups, ([date, sales]) => <section className={card} key={date}><h2 className="border-b border-line p-4 font-extrabold"><DateText date={date}/></h2><SaleRows sales={sales} profit/></section>)}</div> :
      <div className={card}><Empty icon={ReceiptText} title={t('No sales in this period')} note={t('Try another date or record a sale.')}/></div>}
  </>
}
const summaryMetrics = [
  ['total_sales', 'Total sales', ReceiptText, 'green'], ['total_profit', 'Total profit', TrendingUp, 'green'],
  ['total_credit_given', 'Credit given', BookOpen, 'red'], ['total_payments_received', 'Payments received', Wallet, 'blue'],
] as const
export function Reports() {
  const { t, shop, show, name } = useUI()
  const state = usePeriod()
  const sum = totals(shop, state.start, state.end)
  const chart = []
  for (let date = state.start; date <= state.end; date = shift(date, 'Day', 1)) {
    const day = totals(shop, date)
    chart.push({ label: formatDate(date, shop.settings.language, { day: 'numeric', month: 'short' }), sales: day.total_sales, profit: day.total_profit })
  }
  const summary = [name, t('Reports'), `${formatDate(state.start, shop.settings.language)} – ${formatDate(state.end, shop.settings.language)}`, '', ...summaryMetrics.map(([k, label]) => `${t(label)}: ${money(sum[k])}`)].join('\n')
  return <>
    <Heading title={t('Reports')} description={t('See how your shop is doing over time.')} action={<Button onClick={() => show({ kind: 'share', text: summary })}><Share2 className="size-4"/>{t('Export / Share')}</Button>}/>
    <PeriodControls state={state} report/>
    <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{summaryMetrics.map(([k, label, icon, tone]) => <Metric key={k} label={t(label)} value={sum[k]} icon={icon} tone={sum[k] < 0 ? 'red' : tone}/>)}</div>
    <section className={`${card} min-w-0 p-4 sm:p-5`}><h2 className="text-lg font-extrabold">{t('Sales and profit')}</h2>
      {sum.sales.length || sum.transactions.length ? <>
        <div className="my-3 flex flex-wrap gap-4 text-sm font-bold text-muted">{[[t('Sales'), '#26a87b'], [t('Profit'), '#6c85e6']].map(([label, color]) => <span key={label} className="flex items-center gap-2"><span className="size-3 rounded-sm" style={{ backgroundColor: color }}/>{label}</span>)}</div>
        <div dir="ltr" className="h-64 min-w-0"><ResponsiveContainer width="100%" height="100%"><ComposedChart data={chart} margin={{ top: 8, right: 8, bottom: 8, left: 0 }} accessibilityLayer>
          <CartesianGrid stroke="var(--line)" vertical={false}/><XAxis dataKey="label" tick={{ fontSize: 12, fill: 'var(--muted)' }} minTickGap={22}/><YAxis tick={{ fontSize: 12, fill: 'var(--muted)' }} width={58} tickFormatter={v => new Intl.NumberFormat('en', { notation: 'compact' }).format(Number(v))}/>
          <Tooltip formatter={value => money(Number(value))} contentStyle={{ background: 'var(--panel)', border: '1px solid var(--line)', borderRadius: 12, color: 'var(--ink)' }} itemStyle={{ color: 'var(--ink)' }}/>
          <Bar name={t('Sales')} dataKey="sales" fill="#26a87b" radius={[5, 5, 0, 0]} maxBarSize={48} isAnimationActive={false}/><Line name={t('Profit')} dataKey="profit" stroke="#6c85e6" strokeWidth={3} dot={{ r: 3 }} isAnimationActive={false}/>
        </ComposedChart></ResponsiveContainer></div>
      </> : <Empty icon={BarChart3} title={t('No activity in this period')} note={t('Sales and transactions will appear when recorded.')}/>}
    </section>
  </>
}
export function DailyClosing() {
  const ui = useUI()
  const { shop, t, today, show, change, name } = ui
  const saved = shop.daily_closings.find(x => x.date === today && x.is_closed)
  const values = saved ?? totals(shop, today)
  const [actual, setActual] = useState(''), [notes, setNotes] = useState('')
  const summary = [name, t('Daily Closing'), formatDate(today, shop.settings.language), ...summaryMetrics.map(([k, label]) => `${t(label)}: ${money(values[k])}`),
    `${t('Expected cash in hand')}: ${money(values.expected_cash)}`, ...(saved ? [`${t('Actual cash counted')}: ${money(saved.cash_in_hand)}`, `${t('Cash difference')}: ${money(round(saved.cash_in_hand - saved.expected_cash))}`, `${t('Notes')}: ${saved.notes || t('No notes')}`] : [])].join('\n')
  return <>
    <Heading title={t('Daily Closing')} description={t('Check today’s money before closing the shop.')} back="/" action={<Button onClick={() => whatsapp(ui, summary)}><MessageCircle className="size-4"/>{t('WhatsApp Share')}</Button>}/>
    <div className="mb-4 grid gap-3 sm:grid-cols-2">{summaryMetrics.map(([k, label, icon, tone]) => <Metric key={k} label={t(label)} value={values[k]} icon={icon} tone={values[k] < 0 ? 'red' : tone}/>)}</div>
    <Metric label={t('Expected cash in hand')} value={values.expected_cash} icon={Wallet} note={t('Cash sales plus payments received. Credit sales are not counted as cash.')}/>
    {saved ? <section className={`${card} mt-4 grid gap-2 p-5`}><h2 className="flex items-center gap-2 text-lg font-extrabold text-brand"><CalendarCheck2 className="size-5"/>{t('Day closed')} · <DateText date={today}/></h2><p className="text-sm text-muted">{t('This closing is saved and cannot be edited.')}</p><p>{t('Actual cash counted')}: <strong><Money value={saved.cash_in_hand}/></strong></p><p>{t('Cash difference')}: <strong><Money value={round(saved.cash_in_hand - saved.expected_cash)}/></strong></p><p className="break-words whitespace-pre-wrap">{t('Notes')}: {saved.notes || t('No notes')}</p></section> :
      <form className={`${card} mt-4 grid gap-4 p-5`} onSubmit={e => { e.preventDefault(); show({ kind: 'confirm', title: 'Close Today', message: 'Save today’s closing? This snapshot cannot be changed later.', label: 'Close Today', action: () => change(s => closeDay(s, today, actual.trim() ? Number(actual) : NaN, notes.trim()), 'Closing saved.') }) }}>
        <Field label={t('Actual cash counted')} type="number" inputMode="decimal" min="0" step=".01" required value={actual} onChange={e => setActual(e.target.value)}/>
        <label className="grid gap-1.5 text-sm font-bold">{t('Notes')}<textarea className={input} value={notes} maxLength={1000} rows={3} onChange={e => setNotes(e.target.value)}/></label>
        <Button variant="primary" type="submit" className="justify-self-start">{t('Close Today')}</Button>
      </form>}
  </>
}

export function Settings() {
  const { shop, t, today, change, notify, show, install } = useUI()
  const s = shop.settings
  const update = (values: Partial<ShopSettings>) => change(last => ({ ...last, settings: { ...last.settings, ...values } }))
  return <>
    <Heading title={t('Settings')} description={t('Manage your shop, preferences, and backups.')}/>
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <form key={JSON.stringify([s.shop_name, s.owner_name, s.phone])} className={`${card} grid gap-4 p-5`} onSubmit={e => {
        e.preventDefault()
        const form = new FormData(e.currentTarget)
        const shop_name = String(form.get('shop_name')).trim()
        if (!shop_name) return notify('Enter a name.', true)
        change(last => ({ ...last, settings: { ...last.settings, shop_name, owner_name: String(form.get('owner_name')).trim(), phone: String(form.get('phone')).trim() } }), 'Profile saved.')
      }}>
        <h2 className="text-lg font-extrabold">{t('Shop profile')}</h2><Field label={t('Shop name')} name="shop_name" required maxLength={80} defaultValue={s.shop_name === 'My Shop' ? t(s.shop_name) : s.shop_name}/><Field label={t('Owner name')} name="owner_name" maxLength={80} defaultValue={s.owner_name}/><Field label={t('Phone')} name="phone" type="tel" dir="ltr" maxLength={30} defaultValue={s.phone}/><Button className="justify-self-start" variant="primary" type="submit">{t('Save profile')}</Button>
      </form>
      <section className={`${card} grid gap-3 p-5`}><h2 className="text-lg font-extrabold">{t('Preferences')}</h2>
        <label className="grid gap-1.5 text-sm font-bold">{t('Language')}<select className={input} value={s.language} onChange={e => update({ language: e.target.value as ShopSettings['language'] })}><option value="en">{t('English')} · English</option><option value="ur">{t('Urdu')} · اردو</option></select></label>
        <label className="grid gap-1.5 text-sm font-bold">{t('Theme')}<select className={input} value={s.dark_mode} onChange={e => update({ dark_mode: e.target.value as ShopSettings['dark_mode'] })}>{(['auto', 'light', 'dark'] as const).map(mode => <option key={mode} value={mode}>{t(mode[0].toUpperCase() + mode.slice(1))}</option>)}</select></label>
        <div className="divide-y divide-line">{([['large_text', 'Large text'], ['sound_enabled', 'Sounds'], ['vibration_enabled', 'Vibration'], ['reminders_enabled', 'Reminders']] as const).map(([k, label]) => <label key={k} className="flex min-h-11 cursor-pointer items-center justify-between gap-3 py-2 text-sm font-bold"><span>{t(label)}{k === 'reminders_enabled' && <small className="block text-sm font-normal text-muted">{t('Show an in-app closing reminder after 7 PM.')}</small>}</span><input type="checkbox" role="switch" checked={s[k]} className="peer sr-only" onChange={e => update({ [k]: e.target.checked })}/><span aria-hidden="true" className={`flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand ${s[k] ? 'justify-end bg-[#087557]' : 'justify-start bg-[#657971]'}`}><span className="size-5 rounded-full bg-white"/></span></label>)}</div>
      </section>
      <section className={`${card} grid gap-3 p-5 lg:col-span-2`}>
        <h2 className="text-lg font-extrabold">{t('Backup and restore')}</h2><p className="text-sm text-muted">{t('Your shop data lives in this browser. Keep a backup before clearing browser data or changing devices.')}</p>
        <p className="text-sm text-muted">{t('Last backup')}: {s.last_backup_date ? <DateText date={localDay(s.last_backup_date)}/> : t('Never')}</p>
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" onClick={() => {
            const exported = { ...shop, settings: { ...s, last_backup_date: stamp() } }
            if (change(() => exported, 'Backup downloaded.')) download(`shopkeeper-backup-${today}.json`, backup(exported), 'application/json')
          }}><Download className="size-4"/>{t('Export backup')}</Button>
          <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-line px-4 py-2 text-sm font-extrabold hover:bg-soft focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand">
            <Upload className="size-4"/>{t('Restore backup')}
            <input className="sr-only" aria-label={t('Choose backup file')} type="file" accept=".json,application/json" onChange={async e => {
              const file = e.currentTarget.files?.[0]; e.currentTarget.value = ''
              if (!file) return
              try {
                const restored = parseShop(JSON.parse(await file.text()), true)
                show({ kind: 'confirm', title: 'Restore backup', message: 'Restoring replaces all records and preferences on this device. Export your current data first if you want to keep it.', label: 'Restore backup', destructive: true, action: () => change(() => restored, 'Backup restored.', true) })
              } catch { notify('Invalid backup file.', true) }
            }}/>
          </label>
          <Button onClick={install}>{t('Install app')}</Button>
        </div>
      </section>
    </div>
  </>
}
