import { ArrowRight, ArrowUpRight, BookOpen, Calculator, CalendarCheck2, CircleAlert, PackagePlus, ReceiptText, ShoppingBag, TrendingUp, Wallet } from 'lucide-react'
import { motion } from 'framer-motion'
import { Button, Empty, IconBox, Metric, Money, card, useUI } from './ui'
import type { Popup, Tone } from './ui'
import { isLow, newest, totals } from './shop'
import type { Sale } from './shop'

function ShopArt() {
  return <svg aria-hidden="true" viewBox="0 0 430 244" fill="none" className="pointer-events-none absolute bottom-0 end-1 hidden h-full w-[43%] max-w-[450px] sm:block rtl:-scale-x-100">
    <defs><pattern id="hero-dots" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#8aebc1" opacity=".28"/></pattern><linearGradient id="hero-store" x1="194" y1="72" x2="300" y2="213" gradientUnits="userSpaceOnUse"><stop stopColor="#87efbd"/><stop offset="1" stopColor="#35ba8b"/></linearGradient></defs>
    <circle cx="298" cy="124" r="117" fill="#56ddb0" opacity=".08"/><circle cx="298" cy="124" r="100" stroke="#80ebc2" strokeOpacity=".20" strokeDasharray="5 6"/><circle cx="298" cy="124" r="78" stroke="#80ebc2" strokeOpacity=".12"/><path d="M26 31h153v161H26zM345 21h79v139h-79z" fill="url(#hero-dots)"/>
    <path d="M92 207h313M162 222h211" stroke="#75dbb2" strokeOpacity=".28" strokeWidth="2" strokeLinecap="round"/><ellipse cx="265" cy="205" rx="126" ry="14" fill="#003e31" fillOpacity=".4"/>
    <path d="M163 111h164v90H163z" fill="#126858" stroke="#9de9be" strokeWidth="2.5"/><path d="M327 111h28v90h-28z" fill="#155f50" stroke="#73d4aa" strokeWidth="2.5"/>
    <path d="M173 80h144l14 15H156l17-15Z" fill="#81e5b8"/><path d="M179 65c0-3 3-6 6-6h119c3 0 6 3 6 6v15H179V65Z" fill="#155e4e" stroke="#80e8b4" strokeWidth="2"/><path d="M215 70h58" stroke="#b9f6d5" strokeWidth="3" strokeLinecap="round" strokeDasharray="11 5"/>
    <path d="M156 95h176l23 28H141l15-28Z" fill="url(#hero-store)"/><path d="m178 95-10 28h-27l15-28h22Zm44 0-4 28h-25l7-28h22Zm44 0 4 28h-26v-28h22Zm44 0 11 28h-25l-8-28h22Zm22 0 23 28h-10l-13-28Z" fill="#d0f9e3"/><path d="M141 123h214v6c0 8-6 13-13 13-6 0-10-2-13-7-5 9-20 9-25 0-5 9-21 9-26 0-5 9-20 9-25 0-5 9-21 9-26 0-5 9-20 9-25 0-5 9-20 9-25 0-6 9-21 9-26 0-6 0-10-5-10-12Z" fill="#4dcc9d"/>
    <rect x="176" y="150" width="73" height="36" rx="4" fill="#0d5045" stroke="#8be5b9" strokeWidth="2"/><path d="M179 174h67m-58 0v-9h9v9m7 0v-13h9v13m9 0v-7h11v7" stroke="#83deb2" strokeWidth="2" strokeLinejoin="round"/>
    <path d="M267 201v-46a5 5 0 0 1 5-5h39a5 5 0 0 1 5 5v46" fill="#0c5145" stroke="#8be5b9" strokeWidth="2"/><path d="M275 158h33v21h-33z" fill="#278770"/><circle cx="304" cy="187" r="2.5" fill="#aaf0c8"/>
    <path d="M128 188h24v14h-24zM115 173h27v15h-27z" fill="#63d7a7" stroke="#b2f3cd" strokeWidth="1.5"/><path d="M374 185h25l-4 17h-17l-4-17Z" fill="#79dfb1"/><path d="M386 185c0-15-10-18-15-20 0 9 5 14 15 17m1-1c2-16 9-20 15-22-1 10-6 17-15 22m0 1c-6-16-3-22 0-28 5 8 5 15 0 28" stroke="#a5ebbb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M117 63v18m-9-9h18m241-22v14m-7-7h14m-9 95v10m-5-5h10M145 40v8m-4-4h8" stroke="#b0f1c9" strokeWidth="2" strokeLinecap="round"/><circle cx="96" cy="117" r="3" fill="#99eebd"/><circle cx="399" cy="97" r="3" fill="#99eebd"/>
  </svg>
}

export function SaleRows({ sales, profit = false }: { sales: Sale[]; profit?: boolean }) {
  const { t } = useUI()
  return <div className="px-4 sm:px-5">
    <div aria-hidden="true" className={`hidden gap-3 border-b border-line py-2 text-sm font-bold text-muted sm:grid ${profit ? 'grid-cols-[2fr_.55fr_1fr_1fr_1fr]' : 'grid-cols-[2fr_.65fr_1fr_1fr]'}`}>
      {[t('Item'), t('Qty'), t('Unit price'), t('Total'), ...(profit ? [t('Profit')] : [])].map(s => <span key={s}>{s}</span>)}
    </div>
    <ul className="divide-y divide-line">{sales.map(s => <li key={s.id} className={`grid grid-cols-2 items-center gap-x-3 gap-y-1 py-3 text-sm sm:gap-y-0 ${profit ? 'sm:grid-cols-[2fr_.55fr_1fr_1fr_1fr]' : 'sm:grid-cols-[2fr_.65fr_1fr_1fr]'}`}>
      <span className="col-span-2 break-words font-extrabold sm:col-span-1">{s.item_name}{s.is_credit && <span className="ms-2 inline-block rounded-md bg-danger-soft px-1.5 text-xs text-danger">{t('Credit')}</span>}</span>
      <span><span className="text-muted sm:sr-only">{t('Qty')}: </span>{s.quantity}</span>
      <span><span className="text-muted sm:sr-only">{t('Unit price')}: </span><Money value={s.sale_price / s.quantity}/></span>
      <span className="font-bold"><span className="text-muted sm:sr-only">{t('Total')}: </span><Money value={s.sale_price}/></span>
      {profit && <span className={s.profit < 0 ? 'text-danger' : 'text-brand'}><span className="sm:sr-only">{t('Profit')}: </span><Money value={s.profit}/></span>}
    </li>)}</ul>
  </div>
}
export default function Home() {
  const { shop, t, name, today, hour, go, show } = useUI()
  const sum = totals(shop, today)
  const debtors = shop.customers.filter(c => c.balance_due > 0)
  const low = shop.stock_items.filter(isLow).length
  const closed = shop.daily_closings.some(x => x.date === today && x.is_closed)
  const actions = [
    { title: 'Add Sale', desc: 'Record a sale', icon: ShoppingBag, tone: 'green', kind: 'sale' },
    { title: 'Add Payment', desc: 'Collect udhaar', icon: Wallet, tone: 'blue', kind: 'payment' },
    { title: 'Add Stock', desc: 'Update inventory', icon: PackagePlus, tone: 'purple', kind: 'stock' },
    { title: 'Calculator', desc: 'Do quick maths', icon: Calculator, tone: 'orange', kind: 'calculator' },
  ] as const
  return <div className="space-y-5 lg:space-y-6">
    <section className="relative isolate overflow-hidden rounded-[26px] bg-gradient-to-br from-[#064637] via-[#075d49] to-[#087459] px-5 py-6 text-white shadow-[0_9px_25px_#075b4728] sm:px-8 sm:py-7">
      <ShopArt/>
      <div className="relative">
        <div className="mb-2 flex items-center gap-2 text-xs font-extrabold tracking-[.15em] text-[#adf1d0]"><span className="size-2 rounded-full bg-[#75e7b2]"/>{t('TODAY AT A GLANCE')}</div>
        <h1 className="max-w-[37rem] break-words text-[1.8rem] leading-tight font-extrabold tracking-[-.035em] sm:max-w-[58%] sm:text-[2.4rem]">{t(hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening')}, {name}</h1>
        <p className="mt-2 max-w-[26rem] text-sm text-[#ddf9ed]">{t('Here’s what’s happening in your shop today.')}</p>
        <div className="mt-5 grid max-w-[28rem] grid-cols-2 gap-3">
          {([{ label: 'Today’s sales', value: sum.total_sales, icon: ReceiptText }, { label: 'Today’s profit', value: sum.total_profit, icon: TrendingUp }]).map(({ label, value, icon: Icon }) =>
            <div key={label} className="min-w-0 rounded-[15px] border border-[#90eec54a] bg-[#8cf8cf19] px-3 py-2.5 sm:px-4"><p className="flex items-center gap-1.5 text-sm font-bold text-[#dbf9ec]"><Icon className="size-4 shrink-0 text-[#a8ebc9]"/>{t(label)}</p><p className="mt-0.5 break-words text-2xl font-extrabold"><Money value={value}/></p></div>)}
        </div>
      </div>
    </section>
    <section className={`${card} p-4 sm:p-5`}>
      <h2 className="text-lg font-extrabold">{t('Quick actions')}</h2><p className="mt-0.5 text-sm text-muted">{t('The everyday tools for your shop.')}</p>
      <div className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-3">
        {actions.map(a => <motion.button whileTap={{ scale: .98 }} key={a.kind} onClick={() => show({ kind: a.kind } as Popup)} className="group flex min-w-0 cursor-pointer flex-col items-start gap-2.5 rounded-[16px] border border-line bg-canvas p-3 text-start transition hover:border-brand/45 hover:bg-soft xl:flex-row xl:items-center xl:gap-3">
          <IconBox icon={a.icon} tone={a.tone as Tone}/><span className="min-w-0"><span className="block text-sm font-extrabold">{t(a.title)}</span><span className="block text-sm text-muted">{t(a.desc)}</span></span>
        </motion.button>)}
      </div>
    </section>
    <button onClick={() => go('/daily-closing')} className="flex w-full cursor-pointer items-center gap-3.5 rounded-[18px] border border-brand/20 bg-brand-soft px-4 py-3 text-start transition hover:border-brand active:scale-[.995] sm:px-5">
      <span className="grid size-11 shrink-0 place-items-center rounded-[13px] bg-[#087557] text-white"><CalendarCheck2 className="size-5"/></span>
      <span className="flex-1"><span className="block font-extrabold">{t('Daily Closing')}</span><span className="block text-sm text-muted">{t(closed ? 'View saved closing' : hour >= 19 && shop.settings.reminders_enabled ? 'Closing reminder' : 'Review your totals and close the day.')}</span></span>
      <ArrowRight className="size-5 shrink-0 text-brand rtl:rotate-180"/>
    </button>
    {low > 0 && <button onClick={() => go('/stock')} className="flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-2xl border border-orange-ink/30 bg-orange-soft p-3 text-start text-orange-ink"><CircleAlert className="size-5 shrink-0"/><span><strong>{t('Low stock')} · {low}</strong><span className="block text-sm">{t('Items at or below their alert threshold')}</span></span><ArrowRight className="ms-auto size-5 rtl:rotate-180"/></button>}
    <section><h2 className="mb-2.5 text-xs font-extrabold tracking-[.14em] text-muted">{t('SHOP OVERVIEW')}</h2>
      <div className="grid gap-3 sm:grid-cols-2"><Metric icon={TrendingUp} label={t('Today’s profit')} value={sum.total_profit} tone={sum.total_profit < 0 ? 'red' : 'green'} note={t('After inventory costs')}/><Metric icon={BookOpen} label={t('Outstanding udhaar')} value={debtors.reduce((n, c) => n + c.balance_due, 0)} tone={debtors.length ? 'red' : 'slate'} note={`${debtors.length} · ${t('Customers with a balance')}`}/></div>
    </section>
    <section className={card}>
      <div className="flex flex-wrap items-center justify-between gap-x-3 border-b border-line px-4 py-3 sm:px-5"><div><h2 className="text-lg font-extrabold">{t('Recent sales')}</h2><p className="text-sm text-muted">{t('Sales recorded today')}</p></div><Button variant="ghost" onClick={() => go('/sales')}>{t('View all sales')}<ArrowUpRight className="size-4 rtl:-scale-x-100"/></Button></div>
      {sum.sales.length ? <SaleRows sales={newest(sum.sales).slice(0, 5)}/> : <Empty icon={ReceiptText} title={t('No sales yet')} note={t('Sales you record will appear here.')}/>}
    </section>
  </div>
}
