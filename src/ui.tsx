import { createContext, useContext, useEffect, useRef } from 'react'
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Search, X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Shop } from './shop'
import { dayDate, money } from './shop'
import type { Translate } from './i18n'

export type Popup = { kind: 'sale' | 'stock' | 'customer' | 'credit' | 'payment' | 'calculator' | 'install'; target?: string }
  | { kind: 'confirm'; title: string; message: string; action: () => boolean; label?: string; destructive?: boolean }
  | { kind: 'share'; text: string }
export interface UI { shop: Shop; t: Translate; today: string; hour: number; online: boolean; name: string; toast: { message: string; error: boolean } | null; go: (path: string) => void; show: (popup: Popup) => void; close: () => void;
  change: (update: (s: Shop) => Shop, message?: string, restore?: boolean) => boolean; notify: (message: string, error?: boolean) => void; tap: (sound?: boolean) => void; install: () => void }
export const UIContext = createContext<UI>(null!)
export const useUI = () => useContext(UIContext)
export const card = 'rounded-[20px] border border-line bg-panel shadow-[0_2px_4px_#173d2a06]'
export const input = 'min-h-11 w-full min-w-0 rounded-xl border border-line bg-panel px-3 py-2 text-sm text-ink placeholder:text-muted'
export const iconTones = { green: 'bg-brand-soft text-brand', blue: 'bg-blue-soft text-blue-ink', purple: 'bg-purple-soft text-purple-ink', orange: 'bg-orange-soft text-orange-ink', red: 'bg-danger-soft text-danger', slate: 'bg-soft text-muted' }
export type Tone = keyof typeof iconTones
export function IconBox({ icon: Icon, tone = 'green', className = '' }: { icon: LucideIcon; tone?: Tone; className?: string }) {
  return <span aria-hidden="true" className={`inline-grid size-11 shrink-0 place-items-center rounded-[13px] ${iconTones[tone]} ${className}`}><Icon className="size-[21px]" strokeWidth={1.9}/></span>
}
export function Button({ children, variant = 'neutral', className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'neutral' | 'primary' | 'danger' | 'ghost' }) {
  const styles = { neutral: 'border border-line bg-panel text-ink hover:bg-soft', primary: 'bg-[#087557] text-white hover:bg-[#075f48]', danger: 'bg-danger-soft text-danger hover:underline', ghost: 'text-brand hover:bg-brand-soft' }
  return <button type="button" className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-extrabold transition active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-55 ${styles[variant]} ${className}`} {...props}>{children}</button>
}
export function Field({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return <label className="grid min-w-0 content-start gap-1.5 text-sm font-bold">{label}<input className={input} {...props}/></label>
}
export function SearchField({ label, value, onChange }: {label: string; value: string; onChange: (value: string) => void}) {
  return <label className="relative block min-w-0 grow"><Search className="pointer-events-none absolute start-3 top-3 size-5 text-muted"/><input type="search" className={`${input} ps-10`} aria-label={label} placeholder={label} value={value} onChange={e => onChange(e.target.value)}/></label>
}
export function Heading({ title, description, action, back }: {title: string; description?: string; action?: ReactNode; back?: string}) {
  const { go, t } = useUI()
  return <div className="mb-6 space-y-3">{back && <Button variant="ghost" className="-ms-3" onClick={() => go(back)}><ArrowLeft className="size-4 rtl:rotate-180"/>{t('Back')}</Button>}
    <div className="flex flex-wrap items-center justify-between gap-4"><div><h1 className="text-[1.85rem] leading-tight font-extrabold tracking-tight">{title}</h1>{description && <p className="mt-1.5 text-sm text-muted">{description}</p>}</div>{action}</div></div>
}
export function Money({ value }: { value: number }) { return <bdi dir="ltr" className="tabular-nums">{money(value)}</bdi> }
export function DateText({ date, options }: { date: string; options?: Intl.DateTimeFormatOptions }) {
  const { shop } = useUI()
  return <>{formatDate(date, shop.settings.language, options)}</>
}
export function formatDate(date: string, lang: string, options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) {
  return date ? new Intl.DateTimeFormat(lang === 'ur' ? 'ur-PK' : 'en-GB', options).format(date.length === 10 ? dayDate(date) : new Date(date)) : '—'
}
export function Metric({ label, value, icon, tone = 'green', note, amount = true }: { label: string; value: number; icon: LucideIcon; tone?: Tone; note?: ReactNode; amount?: boolean }) {
  return <div className={`${card} flex min-w-0 items-start gap-3.5 p-4 sm:p-5`}><IconBox icon={icon} tone={tone}/><div className="min-w-0"><p className="text-sm font-bold text-muted">{label}</p><p className={`mt-1 break-words text-[1.5rem] leading-tight font-extrabold tracking-tight ${tone === 'red' ? 'text-danger' : tone === 'green' ? 'text-brand' : ''}`}>{amount ? <Money value={value}/> : value}</p>{note !== undefined && <p className="mt-1 text-sm text-muted">{note}</p>}</div></div>
}
export function Empty({ icon, title, note, action }: { icon: LucideIcon; title: string; note?: string; action?: ReactNode }) {
  return <div className="grid justify-items-center px-4 py-8 text-center"><IconBox icon={icon} tone="slate"/><p className="mt-3 font-extrabold">{title}</p>{note && <p className="mt-1 text-sm text-muted">{note}</p>}{action && <div className="mt-3">{action}</div>}</div>
}
export function Modal({ title, children }: {title: string; children: ReactNode}) {
  const { close, t, toast } = useUI()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dlg = ref.current
    const focus = document.activeElement as HTMLElement | null
    dlg?.showModal()
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { dlg?.close(); document.body.style.overflow = overflow; focus?.focus() }
  }, [])
  return <dialog ref={ref} aria-labelledby="modal-title" onCancel={e => { e.preventDefault(); close() }} onClick={e => { if (e.target === e.currentTarget) close() }}
    className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[36rem] overflow-y-auto rounded-[22px] bg-panel text-ink shadow-2xl backdrop:bg-[#091d16]/60">
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .18 }} className="p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-4"><h2 id="modal-title" className="text-xl font-extrabold">{title}</h2><Button className="size-11 shrink-0 px-0" aria-label={t('Close')} onClick={close}><X className="size-5"/></Button></div>
      {toast && <p role={toast.error ? 'alert' : 'status'} className={`mb-3 rounded-xl px-3 py-2 text-sm font-bold ${toast.error ? 'bg-danger-soft text-danger' : 'bg-brand-soft text-brand'}`}>{t(toast.message)}</p>}
      {children}
    </motion.div>
  </dialog>
}
export function download(filename: string, text: string, type = 'text/plain') {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([text], { type }))
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
export function whatsapp(ui: UI, text: string, phone = '') {
  if (!ui.online) return ui.notify('WhatsApp sharing requires internet.', true)
  let number = phone.replace(/\D/g, '')
  if (number.startsWith('00')) number = number.slice(2)
  if (/^03\d{9}$/.test(number)) number = `92${number.slice(1)}`
  if (!/^[1-9]\d{7,14}$/.test(number)) number = ''
  window.open(`https://wa.me/${number}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer')
}
