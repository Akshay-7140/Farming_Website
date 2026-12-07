// Currency is set to INR. Change 'en-IN' / 'INR' here to switch the whole app (e.g. 'en-US' / 'USD').
const LOCALE = 'en-IN'
const CURRENCY = 'INR'

export const money = (n, compact = false) =>
  new Intl.NumberFormat(LOCALE, {
    style: 'currency',
    currency: CURRENCY,
    maximumFractionDigits: compact ? 1 : 0,
    notation: compact ? 'compact' : 'standard',
  }).format(Number(n) || 0)

export const fdate = (d) =>
  d ? new Date(d).toLocaleDateString(LOCALE, { day: 'numeric', month: 'short', year: 'numeric' }) : '—'

// Short date for tight spaces: "21 Dec", with the year only when it isn't this year.
export const fshort = (d) => {
  if (!d) return '—'
  const dt = new Date(d)
  const opts = { day: 'numeric', month: 'short' }
  if (dt.getFullYear() !== new Date().getFullYear()) opts.year = '2-digit'
  return dt.toLocaleDateString(LOCALE, opts)
}

export const initials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('')

export const todayISO = () => new Date().toISOString().slice(0, 10)

export const isOverdue = (task) => !task.done && task.due && task.due < todayISO()

export function ago(iso) {
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  if (d < 30) return `${d}d ago`
  return fdate(iso)
}

export const cx = (...a) => a.filter(Boolean).join(' ')
