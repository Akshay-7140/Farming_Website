import { useState } from 'react'
import { BadgeIndianRupee, Handshake, Percent, Trophy, UserPlus, XCircle } from 'lucide-react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, Line, LineChart, Pie, PieChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Button, Card, CardHeader, ErrorState, PageHeader, Skeleton, StatCard } from '../components/ui'
import { api } from '../services/api'
import { useAsync } from '../hooks/useAsync'
import { cx, money } from '../lib/format'

const axis = { fontSize: 12, fill: '#8087A5' }
const tip = { borderRadius: 12, border: '1px solid #E5E7F0', boxShadow: '0 8px 24px -8px rgba(23,27,52,.2)', fontSize: 12 }
const iso = (d) => d.toISOString().slice(0, 10)
const monthsAgo = (n) => { const d = new Date(); d.setMonth(d.getMonth() - (n - 1), 1); return iso(d) }
const PRESETS = [['3 months', 3], ['6 months', 6], ['12 months', 12]]

function ChartCard({ title, subtitle, children, className }) {
  return (
    <Card className={className}>
      <CardHeader title={title} subtitle={subtitle} />
      <div className="h-72 px-2 pb-4 pt-2">{children}</div>
    </Card>
  )
}

export default function Reports() {
  const [range, setRange] = useState({ from: monthsAgo(6), to: iso(new Date()) })
  const [preset, setPreset] = useState(6)
  const invalid = range.from > range.to

  const { data, loading, error, reloadWithSpinner } = useAsync(
    () => (invalid ? Promise.resolve(null) : api.reports(range)),
    [range.from, range.to],
  )

  const applyPreset = (n) => { setPreset(n); setRange({ from: monthsAgo(n), to: iso(new Date()) }) }
  const setDate = (k) => (e) => { setPreset(null); setRange({ ...range, [k]: e.target.value }) }

  return (
    <>
      <PageHeader
        title="Reports"
        subtitle="How sales, customers and leads are trending."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-xl border border-slate-200 bg-white p-1">
              {PRESETS.map(([label, n]) => (
                <button key={n} onClick={() => applyPreset(n)} aria-pressed={preset === n} className={cx('rounded-lg px-3 py-1.5 text-xs font-bold transition', preset === n ? 'bg-brand-600 text-white' : 'text-ink-soft hover:bg-slate-100')}>{label}</button>
              ))}
            </div>
            <input type="date" aria-label="From date" className="field w-auto py-2" value={range.from} max={range.to} onChange={setDate('from')} />
            <span className="text-sm text-ink-mute">to</span>
            <input type="date" aria-label="To date" className="field w-auto py-2" value={range.to} min={range.from} onChange={setDate('to')} />
          </div>
        }
      />
      {invalid && <p className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">The start date must be before the end date.</p>}
      {error ? <Card><ErrorState message={error} onRetry={reloadWithSpinner} /></Card> : !data ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-32" />)}</div>
          <Skeleton className="h-80" />
        </div>
      ) : (
        <div className={cx('transition', loading && 'opacity-60')}>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard icon={BadgeIndianRupee} label="Revenue in range" value={money(data.summary.revenue, true)} hint={`${data.summary.dealsWon} deals won`} tone="green" />
            <StatCard icon={Trophy} label="Deal success rate" value={`${data.summary.winRate}%`} hint={`${data.summary.dealsWon} won, ${data.summary.dealsLost} lost`} tone="indigo" />
            <StatCard icon={Percent} label="Lead conversion" value={`${data.summary.conversionRate}%`} hint="Leads created in range" tone="violet" />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <ChartCard title="Monthly sales" subtitle="Revenue from deals won each month">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.monthlySales} margin={{ left: 4, right: 16, top: 8 }}>
                  <CartesianGrid vertical={false} stroke="#EEF0F6" />
                  <XAxis dataKey="month" tick={axis} axisLine={false} tickLine={false} />
                  <YAxis tick={axis} axisLine={false} tickLine={false} width={56} tickFormatter={(v) => money(v, true)} />
                  <Tooltip contentStyle={tip} cursor={{ fill: '#F5F6FA' }} formatter={(v, n) => [n === 'revenue' ? money(v) : v, n === 'revenue' ? 'Revenue' : 'Deals']} />
                  <Bar dataKey="revenue" fill="#5B57EA" radius={[8, 8, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Revenue trend" subtitle="Cumulative revenue across the range">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.monthlySales} margin={{ left: 4, right: 16, top: 8 }}>
                  <defs><linearGradient id="cum" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7C5CF0" stopOpacity={0.3} /><stop offset="100%" stopColor="#7C5CF0" stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid vertical={false} stroke="#EEF0F6" />
                  <XAxis dataKey="month" tick={axis} axisLine={false} tickLine={false} />
                  <YAxis tick={axis} axisLine={false} tickLine={false} width={56} tickFormatter={(v) => money(v, true)} />
                  <Tooltip contentStyle={tip} formatter={(v) => [money(v), 'Cumulative revenue']} />
                  <Area type="monotone" dataKey="cumulative" stroke="#7C3AED" strokeWidth={2.5} fill="url(#cum)" />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Customer growth" subtitle={`${data.summary.newCustomers} new customers in range`}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.customerGrowth} margin={{ left: 4, right: 16, top: 8 }}>
                  <CartesianGrid vertical={false} stroke="#EEF0F6" />
                  <XAxis dataKey="month" tick={axis} axisLine={false} tickLine={false} />
                  <YAxis tick={axis} axisLine={false} tickLine={false} width={40} allowDecimals={false} />
                  <Tooltip contentStyle={tip} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                  <Line type="monotone" dataKey="total" name="Total customers" stroke="#4B3FD8" strokeWidth={2.5} dot={false} />
                  <Line type="monotone" dataKey="added" name="New this month" stroke="#2BA3E8" strokeWidth={2.5} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Lead conversion" subtitle="Leads created vs converted each month">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.leadConversion} margin={{ left: 4, right: 16, top: 8 }}>
                  <CartesianGrid vertical={false} stroke="#EEF0F6" />
                  <XAxis dataKey="month" tick={axis} axisLine={false} tickLine={false} />
                  <YAxis tick={axis} axisLine={false} tickLine={false} width={40} allowDecimals={false} />
                  <Tooltip contentStyle={tip} cursor={{ fill: '#F5F6FA' }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="leads" name="Leads" fill="#C3C9FF" radius={[6, 6, 0, 0]} maxBarSize={22} />
                  <Bar dataKey="converted" name="Converted" fill="#4B3FD8" radius={[6, 6, 0, 0]} maxBarSize={22} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Salesperson performance" subtitle="Revenue won per person">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.repPerformance} layout="vertical" margin={{ left: 8, right: 24, top: 8 }}>
                  <CartesianGrid horizontal={false} stroke="#EEF0F6" />
                  <XAxis type="number" tick={axis} axisLine={false} tickLine={false} tickFormatter={(v) => money(v, true)} />
                  <YAxis type="category" dataKey="name" tick={axis} axisLine={false} tickLine={false} width={64} />
                  <Tooltip contentStyle={tip} cursor={{ fill: '#F5F6FA' }} formatter={(v) => [money(v), 'Revenue']} />
                  <Bar dataKey="revenue" fill="#7C5CF0" radius={[0, 8, 8, 0]} maxBarSize={26} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Deal success rate" subtitle="Won vs lost deals in range">
              {data.summary.dealsWon + data.summary.dealsLost === 0 ? (
                <div className="grid h-full place-items-center text-sm text-ink-mute">No closed deals in this range.</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={[{ name: 'Won', v: data.summary.dealsWon }, { name: 'Lost', v: data.summary.dealsLost }]} dataKey="v" nameKey="name" innerRadius={62} outerRadius={92} paddingAngle={3} cornerRadius={8} stroke="none" label={({ name, v }) => `${name} ${v}`}>
                      <Cell fill="#10B981" />
                      <Cell fill="#F87171" />
                    </Pie>
                    <Tooltip contentStyle={tip} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </ChartCard>
          </div>
        </div>
      )}
    </>
  )
}
