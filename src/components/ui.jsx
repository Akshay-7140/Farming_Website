import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Loader2, X, ChevronLeft, ChevronRight, Inbox } from 'lucide-react'
import { cx, initials } from '../lib/format'

/* ---------- Buttons ---------- */
const VARIANTS = {
  primary: 'bg-brand-600 text-white shadow-sm hover:bg-brand-700 disabled:bg-brand-300',
  secondary: 'border border-slate-200 bg-white text-ink hover:bg-slate-50 disabled:text-ink-mute',
  ghost: 'text-ink-soft hover:bg-slate-100',
  danger: 'bg-red-600 text-white hover:bg-red-700 disabled:bg-red-300',
}
export function Button({ variant = 'primary', size = 'md', icon: Icon, loading, className, children, ...rest }) {
  return (
    <button
      {...rest}
      disabled={loading || rest.disabled}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition disabled:cursor-not-allowed',
        size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-4 py-2.5 text-sm',
        VARIANTS[variant],
        className,
      )}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : Icon && <Icon className="h-4 w-4" />}
      {children}
    </button>
  )
}

export function IconButton({ icon: Icon, label, tone, ...rest }) {
  return (
    <button
      {...rest}
      aria-label={label}
      title={label}
      className={cx(
        'rounded-lg p-2 transition',
        tone === 'danger' ? 'text-ink-mute hover:bg-red-50 hover:text-red-600' : 'text-ink-mute hover:bg-slate-100 hover:text-ink',
      )}
    >
      <Icon className="h-4 w-4" />
    </button>
  )
}

/* ---------- Surfaces ---------- */
export const Card = ({ className, children, ...rest }) => (
  <div {...rest} className={cx('rounded-2xl border border-slate-200/70 bg-white shadow-card', className)}>{children}</div>
)

export function CardHeader({ title, action, subtitle }) {
  return (
    <div className="flex items-start justify-between gap-3 px-5 pb-2 pt-5">
      <div>
        <h3 className="text-[15px] font-bold text-ink">{title}</h3>
        {subtitle && <p className="mt-0.5 text-xs text-ink-mute">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-ink-soft">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

/* ---------- Badges & avatars ---------- */
const TONES = {
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-600/15',
  red: 'bg-red-50 text-red-700 ring-red-600/15',
  amber: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  blue: 'bg-sky-50 text-sky-700 ring-sky-600/15',
  violet: 'bg-violet-50 text-violet-700 ring-violet-600/15',
  indigo: 'bg-brand-50 text-brand-700 ring-brand-600/15',
  slate: 'bg-slate-100 text-slate-600 ring-slate-500/15',
}
const STATUS_TONE = {
  Active: 'green', Inactive: 'slate', Prospect: 'blue',
  New: 'blue', Contacted: 'amber', Qualified: 'violet', Proposal: 'indigo', Converted: 'green', Lost: 'red',
  High: 'red', Medium: 'amber', Low: 'slate',
  Prospecting: 'blue', Qualification: 'violet', Negotiation: 'amber', 'Closed Won': 'green', 'Closed Lost': 'red',
  Admin: 'violet', Manager: 'indigo', 'Sales Representative': 'blue',
  Completed: 'green', Overdue: 'red', Pending: 'slate',
}
export const Badge = ({ children, tone }) => (
  <span className={cx('inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset', TONES[tone || STATUS_TONE[children] || 'slate'])}>
    {children}
  </span>
)

const AVATAR_TONES = ['bg-brand-100 text-brand-700', 'bg-violet-100 text-violet-700', 'bg-sky-100 text-sky-700', 'bg-emerald-100 text-emerald-700', 'bg-amber-100 text-amber-700', 'bg-rose-100 text-rose-700']
export function Avatar({ name = '', size = 'md' }) {
  const tone = AVATAR_TONES[[...name].reduce((s, c) => s + c.charCodeAt(0), 0) % AVATAR_TONES.length]
  return (
    <span className={cx('inline-grid shrink-0 place-items-center rounded-full font-bold', tone, size === 'lg' ? 'h-16 w-16 text-xl' : size === 'sm' ? 'h-7 w-7 text-[10px]' : 'h-9 w-9 text-xs')} aria-hidden>
      {initials(name)}
    </span>
  )
}

/* ---------- Feedback ---------- */
export const Spinner = ({ className }) => <Loader2 className={cx('animate-spin text-brand-600', className || 'h-5 w-5')} />

export const Skeleton = ({ className }) => <div className={cx('animate-pulse rounded-lg bg-slate-100', className)} />

export function EmptyState({ title, text, action }) {
  return (
    <div className="grid place-items-center px-6 py-14 text-center">
      <span className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600"><Inbox className="h-6 w-6" /></span>
      <p className="text-sm font-bold text-ink">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-ink-soft">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export const ErrorState = ({ message, onRetry }) => (
  <div className="grid place-items-center px-6 py-12 text-center">
    <p className="text-sm font-bold text-red-600">{message || 'We could not load this.'}</p>
    {onRetry && <Button variant="secondary" size="sm" className="mt-3" onClick={onRetry}>Try again</Button>}
  </div>
)

/* ---------- Modal ---------- */
export function Modal({ open, onClose, title, children, width = 'max-w-xl' }) {
  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center p-4">
          <motion.div className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className={cx('relative max-h-[92vh] w-full overflow-y-auto rounded-2xl bg-white shadow-pop scroll-thin', width)}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.18 }}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-4">
              <h2 className="text-lg font-bold text-ink">{title}</h2>
              <IconButton icon={X} label="Close" onClick={onClose} />
            </div>
            <div className="p-6">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

export function ConfirmDialog({ open, title, message, confirmLabel = 'Delete', loading, onConfirm, onClose }) {
  return (
    <Modal open={open} onClose={onClose} title={title} width="max-w-md">
      <p className="text-sm text-ink-soft">{message}</p>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button variant="danger" loading={loading} onClick={onConfirm}>{confirmLabel}</Button>
      </div>
    </Modal>
  )
}

/* ---------- Pagination ---------- */
export function Pagination({ page, pageSize, count, onChange }) {
  const pages = Math.max(1, Math.ceil(count / pageSize))
  if (count === 0) return null
  const from = (page - 1) * pageSize + 1
  const to = Math.min(count, page * pageSize)
  const nums = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b)
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3">
      <p className="text-xs text-ink-soft">Showing <b className="text-ink">{from}–{to}</b> of <b className="text-ink">{count}</b></p>
      <nav className="flex items-center gap-1" aria-label="Pagination">
        <IconButton icon={ChevronLeft} label="Previous page" disabled={page <= 1} onClick={() => onChange(page - 1)} />
        {nums.map((n, i) => (
          <span key={n} className="flex items-center">
            {i > 0 && n - nums[i - 1] > 1 && <span className="px-1 text-ink-mute">…</span>}
            <button
              onClick={() => onChange(n)}
              aria-current={n === page ? 'page' : undefined}
              className={cx('h-8 min-w-8 rounded-lg px-2 text-xs font-semibold transition', n === page ? 'bg-brand-600 text-white' : 'text-ink-soft hover:bg-slate-100')}
            >{n}</button>
          </span>
        ))}
        <IconButton icon={ChevronRight} label="Next page" disabled={page >= pages} onClick={() => onChange(page + 1)} />
      </nav>
    </div>
  )
}

/* ---------- Form fields ---------- */
export function Field({ label, error, hint, htmlFor, children }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-[13px] font-semibold text-ink">{label}</label>
      {children}
      {error ? <p className="mt-1 text-xs font-medium text-red-600" role="alert">{error}</p> : hint && <p className="mt-1 text-xs text-ink-mute">{hint}</p>}
    </div>
  )
}

export function StatCard({ icon: Icon, label, value, hint, tone = 'indigo' }) {
  const t = { indigo: 'bg-brand-50 text-brand-600', violet: 'bg-violet-50 text-violet-600', blue: 'bg-sky-50 text-sky-600', green: 'bg-emerald-50 text-emerald-600' }[tone]
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-ink-soft">{label}</p>
        <span className={cx('grid h-9 w-9 place-items-center rounded-xl', t)}><Icon className="h-[18px] w-[18px]" /></span>
      </div>
      <p className="mt-3 text-[28px] font-extrabold leading-none tracking-tight text-ink">{value}</p>
      {hint && <p className="mt-2 text-xs text-ink-mute">{hint}</p>}
    </Card>
  )
}
