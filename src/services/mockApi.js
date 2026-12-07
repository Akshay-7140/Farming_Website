// In-browser stand-in for the Django REST API. Every function mirrors the shape of the
// real endpoints (paginated lists, field-level validation errors), so swapping to Axios is
// a change inside services/api.js only. Data persists in localStorage.
import { seed } from './mockData'

const KEY = 'clientflow-mock-v2'
const load = () => {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* fall through to seed */ }
  return seed()
}
let db = load()
const save = () => {
  try { localStorage.setItem(KEY, JSON.stringify(db)) } catch { /* storage full or blocked */ }
}
const wait = (v, ms = 220) => new Promise((res) => setTimeout(() => res(structuredClone(v)), ms))
const fail = (message, fields) =>
  new Promise((_, rej) => setTimeout(() => rej(Object.assign(new Error(message), { fields })), 220))
const uid = (p) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`
const stripPw = ({ password, ...u }) => u

export const resetMockData = () => { db = seed(); save() }

function resource(name, prefix, searchFields, { uniqueEmail = false } = {}) {
  return {
    async list({ search = '', page = 1, pageSize = 10, ordering = '-created', ...filters } = {}) {
      let rows = [...db[name]]
      Object.entries(filters).forEach(([k, v]) => {
        if (v !== '' && v != null && v !== 'all') rows = rows.filter((x) => String(x[k]) === String(v))
      })
      if (search) {
        const q = search.toLowerCase()
        rows = rows.filter((x) => searchFields.some((f) => String(x[f] ?? '').toLowerCase().includes(q)))
      }
      const desc = ordering.startsWith('-')
      const key = ordering.replace('-', '')
      rows.sort((a, b) => {
        const A = a[key] ?? ''
        const B = b[key] ?? ''
        const c = typeof A === 'number' ? A - B : String(A).localeCompare(String(B))
        return desc ? -c : c
      })
      const count = rows.length
      const results = pageSize === 0 ? rows : rows.slice((page - 1) * pageSize, page * pageSize)
      return wait({ results: name === 'users' ? results.map(stripPw) : results, count, page, pageSize })
    },
    async get(id) {
      const row = db[name].find((x) => x.id === id)
      return row ? wait(name === 'users' ? stripPw(row) : row) : fail('Record not found.')
    },
    async create(data) {
      if (uniqueEmail && db[name].some((x) => x.email.toLowerCase() === String(data.email).toLowerCase()))
        return fail('Validation failed.', { email: 'This email address is already in use.' })
      const stamped = name === 'activities' || name === 'notes' ? new Date().toISOString() : new Date().toISOString().slice(0, 10)
      const row = { ...data, id: uid(prefix), created: data.created || stamped }
      db[name].unshift(row)
      save()
      return wait(row)
    },
    async update(id, data) {
      const i = db[name].findIndex((x) => x.id === id)
      if (i < 0) return fail('Record not found.')
      if (uniqueEmail && data.email && db[name].some((x) => x.id !== id && x.email.toLowerCase() === data.email.toLowerCase()))
        return fail('Validation failed.', { email: 'This email address is already in use.' })
      db[name][i] = { ...db[name][i], ...data, id }
      save()
      return wait(name === 'users' ? stripPw(db[name][i]) : db[name][i])
    },
    async remove(id) {
      db[name] = db[name].filter((x) => x.id !== id)
      save()
      return wait({ ok: true }, 120)
    },
  }
}

export const customers = resource('customers', 'c', ['name', 'company', 'email', 'phone'], { uniqueEmail: true })
export const leads = resource('leads', 'l', ['name', 'company', 'email', 'source'])
export const contacts = resource('contacts', 'ct', ['name', 'email', 'title', 'phone'])
export const deals = resource('deals', 'd', ['title'])
export const tasks = resource('tasks', 't', ['title', 'description'])
export const activities = resource('activities', 'a', ['text'])
export const notes = resource('notes', 'n', ['text'])
const users = resource('users', 'u', ['name', 'email'], { uniqueEmail: true })
export const team = {
  list: users.list,
  update: users.update,
  async remove(id) {
    if (db.users.filter((u) => u.role === 'Admin').length === 1 && db.users.find((x) => x.id === id)?.role === 'Admin')
      return fail('You cannot remove the only Admin.')
    return users.remove(id)
  },
}

export async function lookups() {
  return wait({
    users: db.users.map(stripPw),
    customers: db.customers.map(({ id, name, company }) => ({ id, name, company })),
  }, 80)
}

/* ---------- auth ---------- */
const tokenFor = (u) => ({ access: `mock.${u.id}.${Date.now()}`, refresh: `mockr.${u.id}`, user: stripPw(u) })
export const auth = {
  async login(email, password) {
    const u = db.users.find((x) => x.email.toLowerCase() === email.toLowerCase())
    if (!u || u.password !== password) return fail('Incorrect email or password.')
    return wait(tokenFor(u))
  },
  async register({ name, email, password }) {
    if (db.users.some((x) => x.email.toLowerCase() === email.toLowerCase()))
      return fail('Validation failed.', { email: 'An account with this email already exists.' })
    const u = { id: uid('u'), name, email, password, role: 'Sales Representative', created: new Date().toISOString().slice(0, 10) }
    db.users.push(u)
    save()
    return wait(tokenFor(u))
  },
  async me(token) {
    const id = String(token || '').split('.')[1]
    const u = db.users.find((x) => x.id === id)
    return u ? wait(stripPw(u), 60) : fail('Session expired.')
  },
  async forgotPassword(email) {
    const u = db.users.find((x) => x.email.toLowerCase() === email.toLowerCase())
    let token = null
    if (u) {
      token = Math.random().toString(36).slice(2, 12)
      db.resets[token] = u.id
      save()
    }
    // The real API always answers the same way so it never reveals which emails exist.
    // The mock also hands back the token so you can test the reset page without email.
    return wait({ detail: 'If that email is registered, a reset link is on its way.', devToken: token })
  },
  async resetPassword(token, password) {
    const id = db.resets[token]
    if (!id) return fail('This reset link is invalid or has expired.')
    const u = db.users.find((x) => x.id === id)
    u.password = password
    delete db.resets[token]
    save()
    return wait({ detail: 'Password updated.' })
  },
  async changePassword(userId, current, next) {
    const u = db.users.find((x) => x.id === userId)
    if (!u || u.password !== current) return fail('Validation failed.', { current: 'Current password is incorrect.' })
    u.password = next
    save()
    return wait({ detail: 'Password updated.' })
  },
}

/* ---------- dashboard & reports ---------- */
const monthKey = (iso) => iso.slice(0, 7)
const monthLabel = (key) => {
  const [y, m] = key.split('-').map(Number)
  return `${new Date(y, m - 1, 1).toLocaleString('en', { month: 'short' })} ${String(y).slice(2)}`
}
function monthRange(fromISO, toISO) {
  const out = []
  let [y, m] = fromISO.slice(0, 7).split('-').map(Number)
  const [ty, tm] = toISO.slice(0, 7).split('-').map(Number)
  while ((y < ty || (y === ty && m <= tm)) && out.length < 36) {
    out.push(`${y}-${String(m).padStart(2, '0')}`)
    m += 1
    if (m > 12) { m = 1; y += 1 }
  }
  return out
}
const firstName = (id) => (db.users.find((u) => u.id === id)?.name || '—').split(' ')[0]
const isOpen = (d) => !d.stage.startsWith('Closed')

export async function dashboard() {
  const won = db.deals.filter((d) => d.stage === 'Closed Won')
  const now = new Date()
  const from = new Date(now.getFullYear(), now.getMonth() - 11, 1).toISOString().slice(0, 10)
  const months = monthRange(from, now.toISOString().slice(0, 10))
  const converted = db.leads.filter((l) => l.status === 'Converted').length
  const stages = ['Prospecting', 'Qualification', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost']
  return wait({
    stats: {
      customers: db.customers.length,
      leads: db.leads.length,
      activeDeals: db.deals.filter(isOpen).length,
      revenue: won.reduce((s, d) => s + d.amount, 0),
      conversionRate: db.leads.length ? Math.round((converted / db.leads.length) * 100) : 0,
      openPipelineValue: db.deals.filter(isOpen).reduce((s, d) => s + d.amount, 0),
    },
    monthlyRevenue: months.map((k) => ({
      month: monthLabel(k),
      revenue: won.filter((d) => monthKey(d.closeDate) === k).reduce((s, d) => s + d.amount, 0),
    })),
    salesPerformance: db.users
      .filter((u) => u.role !== 'Admin')
      .map((u) => ({
        name: u.name.split(' ')[0],
        revenue: won.filter((d) => d.owner === u.id).reduce((s, d) => s + d.amount, 0),
      })),
    pipeline: stages.map((stage) => {
      const rows = db.deals.filter((d) => d.stage === stage)
      return { stage, count: rows.length, value: rows.reduce((s, d) => s + d.amount, 0) }
    }),
    recentCustomers: [...db.customers].sort((a, b) => b.created.localeCompare(a.created)).slice(0, 5),
    recentActivities: [...db.activities]
      .sort((a, b) => b.created.localeCompare(a.created))
      .slice(0, 6)
      .map((a) => ({ ...a, userName: firstName(a.user) })),
    upcomingTasks: db.tasks.filter((t) => !t.done).sort((a, b) => a.due.localeCompare(b.due)).slice(0, 5),
  })
}

export async function reports({ from, to }) {
  const months = monthRange(from, to)
  const inRange = (iso) => iso.slice(0, 7) >= months[0] && iso.slice(0, 7) <= months[months.length - 1]
  const won = db.deals.filter((d) => d.stage === 'Closed Won' && inRange(d.closeDate))
  const lost = db.deals.filter((d) => d.stage === 'Closed Lost' && inRange(d.closeDate))
  let running = 0
  const monthlySales = months.map((k) => {
    const rows = won.filter((d) => monthKey(d.closeDate) === k)
    const revenue = rows.reduce((s, d) => s + d.amount, 0)
    running += revenue
    return { month: monthLabel(k), revenue, deals: rows.length, cumulative: running }
  })
  const customerGrowth = months.map((k) => ({
    month: monthLabel(k),
    added: db.customers.filter((c) => monthKey(c.created) === k).length,
    total: db.customers.filter((c) => monthKey(c.created) <= k).length,
  }))
  const leadConversion = months.map((k) => {
    const rows = db.leads.filter((l) => monthKey(l.created) === k)
    const conv = rows.filter((l) => l.status === 'Converted').length
    return { month: monthLabel(k), leads: rows.length, converted: conv, rate: rows.length ? Math.round((conv / rows.length) * 100) : 0 }
  })
  const repPerformance = db.users
    .filter((u) => u.role !== 'Admin')
    .map((u) => ({
      name: u.name.split(' ')[0],
      revenue: won.filter((d) => d.owner === u.id).reduce((s, d) => s + d.amount, 0),
      won: won.filter((d) => d.owner === u.id).length,
      lost: lost.filter((d) => d.owner === u.id).length,
    }))
  const totalLeads = leadConversion.reduce((s, m) => s + m.leads, 0)
  const totalConv = leadConversion.reduce((s, m) => s + m.converted, 0)
  return wait({
    monthlySales,
    customerGrowth,
    leadConversion,
    repPerformance,
    summary: {
      revenue: won.reduce((s, d) => s + d.amount, 0),
      dealsWon: won.length,
      dealsLost: lost.length,
      winRate: won.length + lost.length ? Math.round((won.length / (won.length + lost.length)) * 100) : 0,
      newCustomers: customerGrowth.reduce((s, m) => s + m.added, 0),
      conversionRate: totalLeads ? Math.round((totalConv / totalLeads) * 100) : 0,
    },
  })
}
