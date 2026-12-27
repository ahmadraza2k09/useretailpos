import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { MotionConfig, motion } from 'framer-motion'
import { BarChart3, BookOpen, CalendarDays, Check, ChevronRight, CircleAlert, House, Moon, Package, ReceiptText, Settings as SettingsIcon, ShieldCheck, Store, Sun, WifiOff } from 'lucide-react'
import { translator } from './i18n'
import { dayKey, emptyShop, readStored, storageKey, writeStored } from './shop'
import type { Shop } from './shop'
import { Button, DateText, Heading, UIContext, download } from './ui'
import type { Popup, UI } from './ui'
import Home from './Home'
import Forms from './Forms'
import { CustomerDetails, DailyClosing, Khata, Reports, Sales, Settings, Stock } from './Pages'

const nav = [
  { path: '/', label: 'Home', icon: House },
  { path: '/khata', label: 'Khata', icon: BookOpen },
  { path: '/sales', label: 'Sales', icon: ReceiptText },
  { path: '/stock', label: 'Stock', icon: Package },
  { path: '/reports', label: 'Reports', icon: BarChart3 },
  { path: '/settings', label: 'Settings', icon: SettingsIcon },
]
const base = import.meta.env.BASE_URL.replace(/\/$/, '')
const href = (route: string) => `${base}${route}`
const pathNow = () => ((base && location.pathname.startsWith(`${base}/`)) ? location.pathname.slice(base.length) : location.pathname).replace(/\/+$/, '') || '/'
const read = () => { try { return { shop: readStored(localStorage), locked: false } } catch { return { shop: emptyShop(), locked: true } } }
interface InstallPrompt extends Event { prompt: () => Promise<unknown> }

export default function App() {
  const [saved, setSaved] = useState(read)
  const savedRef = useRef(saved)
  const { shop, locked } = saved
  const [route, setRoute] = useState(pathNow), [popup, setPopup] = useState<Popup | null>(null)
  const [clock, setClock] = useState(() => new Date()), [online, setOnline] = useState(navigator.onLine)
  const [ready, setReady] = useState(false)
  const [toast, setToast] = useState<{ message: string; error: boolean } | null>(null)
  const timeout = useRef(0)
  const installPrompt = useRef<InstallPrompt | null>(null)
  const audio = useRef<AudioContext | null>(null)
  const main = useRef<HTMLElement>(null)
  const t = translator(shop.settings.language)
  const hour = clock.getHours(), today = dayKey(clock)
  const theme = shop.settings.dark_mode === 'auto' ? hour >= 19 || hour < 6 ? 'dark' : 'light' : shop.settings.dark_mode
  const name = shop.settings.shop_name === 'My Shop' ? t('My Shop') : shop.settings.shop_name
  const detail = route.startsWith('/customer/')
  const subpage = detail || route === '/daily-closing'
  const active = detail ? '/khata' : route
  const title = route === '/' ? 'Dashboard' : route === '/daily-closing' ? 'Daily Closing' : detail ? 'Customer' : nav.find(n => n.path === route)?.label ?? 'Page not found'
  useLayoutEffect(() => {
    document.documentElement.lang = shop.settings.language
    document.documentElement.dir = shop.settings.language === 'ur' ? 'rtl' : 'ltr'
    document.documentElement.dataset.theme = theme
    document.documentElement.dataset.large = String(shop.settings.large_text)
    document.title = `${t(title)} · ${t('Shopkeeper')}`
  }, [shop.settings.language, shop.settings.large_text, theme, title])
  useEffect(() => {
    const tick = () => setClock(new Date())
    const interval = window.setInterval(tick, 15_000)
    const onPop = () => { setRoute(pathNow()); setPopup(null); window.scrollTo(0, 0); requestAnimationFrame(() => main.current?.focus()) }
    const onNetwork = () => setOnline(navigator.onLine)
    const onStorage = (event: StorageEvent) => { if (event.key === storageKey || event.key === null) { const next = read(); savedRef.current = next; setSaved(next) } }
    const onInstall = (event: Event) => { event.preventDefault(); installPrompt.current = event as InstallPrompt }
    window.addEventListener('popstate', onPop)
    window.addEventListener('online', onNetwork); window.addEventListener('offline', onNetwork)
    window.addEventListener('storage', onStorage)
    window.addEventListener('beforeinstallprompt', onInstall)
    document.addEventListener('visibilitychange', tick)
    if (import.meta.env.PROD && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register(href('/sw.js')).then(() => navigator.serviceWorker.ready).then(() => setReady(true)).catch(() => {})
    }
    return () => {
      window.clearInterval(interval); window.clearTimeout(timeout.current)
      window.removeEventListener('popstate', onPop)
      window.removeEventListener('online', onNetwork); window.removeEventListener('offline', onNetwork)
      window.removeEventListener('storage', onStorage); window.removeEventListener('beforeinstallprompt', onInstall)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [])
  const go = (path: string) => {
    if (path !== route) { history.pushState(null, '', href(path)); setRoute(path); window.scrollTo(0, 0); requestAnimationFrame(() => main.current?.focus()) }
    setPopup(null)
  }
  function notify(message: string, error = false) {
    window.clearTimeout(timeout.current); setToast({ message, error })
    timeout.current = window.setTimeout(() => setToast(null), 4500)
  }
  function tap(sound = false, settings = savedRef.current.shop.settings) {
    if (settings.vibration_enabled) { try { navigator.vibrate?.(15) } catch { /* Optional device feature */ } }
    if (sound && settings.sound_enabled) {
      try {
        audio.current ??= new AudioContext()
        const a = audio.current
        void a.resume().catch(() => {})
        const osc = a.createOscillator(), volume = a.createGain()
        osc.frequency.value = 630
        volume.gain.setValueAtTime(.075, a.currentTime)
        volume.gain.exponentialRampToValueAtTime(.001, a.currentTime + .14)
        osc.connect(volume).connect(a.destination); osc.start(); osc.stop(a.currentTime + .15)
      } catch { /* Optional device feature */ }
    }
  }
  const change: UI['change'] = (update, message, restore = false) => {
    const latest = read()
    if (latest.locked && !restore) { notify('Saved data could not be read. Export or restore a backup before making changes.', true); return false }
    let next
    try { next = { shop: update(latest.shop), locked: false } }
    catch (error) { notify(error instanceof Error ? error.message : 'Could not save data on this device.', true); return false }
    try { writeStored(localStorage, next.shop) }
    catch { notify('Could not save data on this device.', true); return false }
    savedRef.current = next; setSaved(next)
    if (message) { notify(message); tap(true, next.shop.settings) }
    return true
  }
  const show = (next: Popup) => { setToast(null); setPopup(next) }
  const install = () => {
    const prompt = installPrompt.current
    if (prompt) { installPrompt.current = null; void prompt.prompt().catch(() => show({ kind: 'install' })) }
    else show({ kind: 'install' })
  }
  const ui: UI = { shop, t, today, hour, online, name, toast, go, show, close: () => setPopup(null), change, notify, tap, install }
  const link = (path: string, e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey && e.button === 0) { e.preventDefault(); go(path) }
  }
  let customerId = ''
  if (detail) { try { customerId = decodeURIComponent(route.slice('/customer/'.length)) } catch { /* Invalid URL */ } }
  const page = route === '/' ? <Home/> : route === '/khata' ? <Khata/> : detail ? <CustomerDetails customerId={customerId}/> : route === '/sales' ? <Sales/> : route === '/stock' ? <Stock/> : route === '/reports' ? <Reports/> : route === '/daily-closing' ? <DailyClosing/> : route === '/settings' ? <Settings/> : <Heading title={t('Page not found')} action={<Button onClick={() => go('/')}>{t('Go to dashboard')}</Button>}/>
  return <UIContext.Provider value={ui}><MotionConfig reducedMotion="user">
    <aside className="fixed inset-y-0 start-0 z-10 hidden w-[234px] flex-col border-e border-line bg-panel lg:flex">
      <a href={href('/')} onClick={e => link('/', e)} className="flex min-h-[77px] items-center gap-3 px-6"><span className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-[#087557] text-white shadow-[0_4px_9px_#08755738]"><Store className="size-6" strokeWidth={1.8}/></span><span><strong className="block text-[1.14rem] leading-snug font-extrabold tracking-tight">{t('Shopkeeper')}</strong><small className="block text-xs font-extrabold tracking-[.095em] text-muted">{t('SHOP MANAGEMENT')}</small></span></a>
      <div className="px-5 pt-7"><p className="mb-3 px-2 text-xs font-extrabold tracking-[.15em] text-muted">{t('WORKSPACE')}</p>
        <nav aria-label={t('WORKSPACE')} className="grid gap-1.5">{nav.map(({ path, label, icon: Icon }) => <a key={path} href={href(path)} aria-current={route === path ? 'page' : undefined} onClick={e => link(path, e)}
          className={`flex min-h-11 items-center gap-3 rounded-[11px] px-3.5 py-2 text-sm font-extrabold transition ${active === path ? 'bg-brand-soft text-brand' : 'text-muted hover:bg-soft hover:text-ink'}`}><Icon className="size-5 shrink-0" strokeWidth={1.9}/>{t(path === '/' ? 'Dashboard' : label)}{active === path && <span className="ms-auto size-1.5 rounded-full bg-brand"/>}</a>)}</nav>
      </div>
      <div className="mt-auto px-5 pb-6 pt-4"><div className="flex items-center gap-2.5 rounded-[15px] border border-line bg-canvas px-3 py-3"><span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-brand-soft text-brand"><ShieldCheck className="size-5"/></span><div className="min-w-0"><p className="text-sm font-extrabold">{t('Local workspace')}</p><p className="text-sm text-muted">{t('Stored on this device')}</p></div></div></div>
    </aside>
    <div className="lg:ms-[234px]">
      <header className="border-b border-line bg-panel">
        <div className="mx-auto flex min-h-[66px] max-w-[1370px] flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-2 sm:px-7 lg:min-h-[74px] xl:px-9">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#087557] text-white lg:hidden"><Store className="size-5"/></span>
            <span className="text-base font-extrabold lg:hidden">{t('Shopkeeper')}</span>
            <span className="hidden items-center gap-2 text-sm font-bold text-muted lg:flex"><span>{t('WORKSPACE')}</span><ChevronRight className="size-4 rtl:rotate-180"/><span className="font-extrabold text-ink">{t(title)}</span></span>
          </div>
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <span className="hidden items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm font-bold text-muted sm:flex"><CalendarDays className="size-4 text-brand"/><DateText date={today} options={{ weekday: 'long', day: 'numeric', month: 'long' }}/></span>
            <span className="hidden items-center gap-1.5 rounded-full bg-brand-soft px-2.5 py-1 text-xs font-extrabold text-brand md:flex">
              {online ? <span className="size-1.5 rounded-full bg-brand"/> : <WifiOff className="size-3.5"/>}{t(!online ? 'Offline' : ready ? 'Offline ready' : 'Local storage')}
            </span>
            <Button className="size-11 px-0" aria-label={t(theme === 'dark' ? 'Light' : 'Dark')} title={t(theme === 'dark' ? 'Light' : 'Dark')} onClick={() => change(s => ({ ...s, settings: { ...s.settings, dark_mode: theme === 'dark' ? 'light' : 'dark' } }))}>{theme === 'dark' ? <Sun className="size-5 text-muted"/> : <Moon className="size-5 text-muted"/>}</Button>
          </div>
        </div>
      </header>
      <main ref={main} tabIndex={-1} className={`mx-auto max-w-[1370px] px-4 pt-5 outline-none sm:px-7 lg:pt-7 xl:px-9 ${subpage ? 'pb-8' : 'pb-[calc(5.25rem+env(safe-area-inset-bottom))] lg:pb-8'}`}>
        {locked && <div role="alert" className="mb-4 flex flex-wrap items-center gap-2 rounded-xl bg-danger-soft p-3 text-sm text-danger"><CircleAlert className="size-4"/>{t('Saved data could not be read. Export or restore a backup before making changes.')}<Button onClick={() => { try { download('shopkeeper-original.txt', localStorage.getItem(storageKey) ?? '') } catch { notify('Could not save data on this device.', true) } }}>{t('Download original data')}</Button></div>}
        <motion.div key={route} initial={{ y: 4 }} animate={{ y: 0 }} transition={{ duration: .2 }}>{page}</motion.div>
      </main>
    </div>
    {!subpage && <nav aria-label={t('WORKSPACE')} className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-6 border-t border-line bg-panel px-1 pt-1 pb-[env(safe-area-inset-bottom)] shadow-[0_-3px_16px_#132e2310] lg:hidden">{nav.map(({ path, label, icon: Icon }) => <a key={path} href={href(path)} onClick={e => link(path, e)} aria-current={route === path ? 'page' : undefined}
      className={`mx-px flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-lg px-0.5 text-center text-xs leading-tight font-extrabold ${route === path ? 'bg-brand-soft text-brand' : 'text-muted hover:bg-soft'}`}><Icon className="size-5 shrink-0"/><span>{t(label)}</span></a>)}</nav>}
    {popup && <Forms key={popup.kind} popup={popup}/>}
    {!popup && toast && <div role={toast.error ? 'alert' : 'status'} className={`fixed end-4 z-30 ${subpage ? 'bottom-4' : 'bottom-[calc(4.75rem+env(safe-area-inset-bottom))] lg:bottom-5'} flex max-w-[calc(100%-2rem)] items-center gap-2 rounded-xl border border-line bg-panel px-4 py-3 text-sm font-extrabold shadow-lg ${toast.error ? 'text-danger' : 'text-brand'}`}>{toast.error ? <CircleAlert className="size-5 shrink-0"/> : <Check className="size-5 shrink-0"/>}{t(toast.message)}</div>}
  </MotionConfig></UIContext.Provider>
}
