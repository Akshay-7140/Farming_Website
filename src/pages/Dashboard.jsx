import { Link } from 'react-router-dom'
import { Users, Target, Handshake, Wallet, CalendarClock, ArrowRight } from 'lucide-react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Avatar, Badge, Button, Card, CardHeader, EmptyState, ErrorState, PageHeader, Skeleton, StatCard } from '../components/ui'
import { api } from '../services/api'
import { useAsync } from '../hooks/useAsync'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { ACTIVITY_ICONS } from './Activities'
import { ago, cx, fdate, isOverdue, money } from '../lib/format'

const STAGE_BAR = ['bg-sky-500', 'bg-violet-500', 'bg-brand-500', 'bg-amber-500', 'bg-emerald-500', 'bg-red-400']
const axis = { fontSize: 12, fill: '#8087A5' }
const tip = { borderRadius: 12, border: '1px solid #E5E7F0', boxShadow: '0 8px 24px -8px rgba(23,27,52,.2)', fontSize: 12 }

export default function Dashboard() {
  const { user } = useAuth()
  const toast = useToast()
  // Refreshes every 30 seconds and whenever the tab is focused again.
  const { data, loading, error, reload, reloadWithSpinner } = useAsync(() => api.dashboard(), [], { refreshMs: 30000 })

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  if (error && !data) return <ErrorState message={error} onRetry={reloadWithSpinner} />
  if (loading && !data)
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-72" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-32" />)}</div>
        <div className="grid gap-6 lg:grid-cols-3"><Skeleton className="h-80 lg:col-span-2" /><Skeleton className="h-80" /></div>
      </div>
    )

  const { stats, monthlyRevenue, salesPerformance, pipeline, recentCustomers, recentActivities, upcomingTasks } = data
  const maxCount = Math.max(1, ...pipeline.map((p) => p.count))
  const ring = [{ name: 'Converted', v: stats.conversionRate }, { name: 'Other', v: 100 - stats.conversionRate }]

  const complete = async (t) => {
    try { await api.tasks.update(t.id, { done: true }); toast.success('Task completed.'); reload() } catch (e) { toast.error(e.message) }
  }

  return (
    <>
      <PageHeader
        title={`${greeting}, ${user.name.split(' ')[0]}`}
        subtitle={`${new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}. ${money(stats.openPipelineValue, true)} is open in your pipeline.`}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Users} label="Total customers" value={stats.customers} hint="Across all sales reps" tone="indigo" />
        <StatCard icon={Target} label="Total leads" value={stats.leads} hint="New and in progress" tone="violet" />
        <StatCard icon={Handshake} label="Active deals" value={stats.activeDeals} hint={`${money(stats.openPipelineValue, true)} in play`} tone="blue" />
        <StatCard icon={Wallet} label="Total revenue" value={money(stats.revenue, true)} hint="From closed-won deals" tone="green" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Monthly revenue" subtitle="Closed-won deals, last 12 months" />
          <div className="h-72 px-2 pb-4 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyRevenue} margin={{ left: 4, right: 16, top: 8 }}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#5B57EA" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#5B57EA" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="#EEF0F6" />
                <XAxis dataKey="month" tick={axis} axisLine={false} tickLine={false} interval="preserveStartEnd" />
                <YAxis tick={axis} axisLine={false} tickLine={false} width={56} tickFormatter={(v) => money(v, true)} />
                <Tooltip contentStyle={tip} formatter={(v) => [money(v), 'Revenue']} />
                <Area type="monotone" dataKey="revenue" stroke="#4B3FD8" strokeWidth={2.5} fill="url(#rev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader title="Lead conversion rate" subtitle="Leads that became customers" />
          <div className="relative mx-auto h-56 w-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={ring} dataKey="v" innerRadius={72} outerRadius={92} startAngle={90} endAngle={-270} stroke="none" cornerRadius={8} paddingAngle={2}>
                  <Cell fill="#5B57EA" />
                  <Cell fill="#ECEEF7" />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
              <div><p className="text-4xl font-extrabold tracking-tight">{stats.conversionRate}%</p><p className="text-xs font-semibold text-ink-mute">converted</p></div>
            </div>
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Sales performance" subtitle="Revenue won per salesperson" />
          <div className="h-64 px-2 pb-4 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesPerformance} margin={{ left: 4, right: 16, top: 8 }}>
                <CartesianGrid vertical={false} stroke="#EEF0F6" />
                <XAxis dataKey="name" tick={axis} axisLine={false} tickLine={false} />
                <YAxis tick={axis} axisLine={false} tickLine={false} width={56} tickFormatter={(v) => money(v, true)} />
                <Tooltip contentStyle={tip} cursor={{ fill: '#F5F6FA' }} formatter={(v) => [money(v), 'Revenue']} />
                <Bar dataKey="revenue" fill="#7C5CF0" radius={[8, 8, 0, 0]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader title="Sales pipeline" subtitle="Deals by stage" action={<Link to="/deals" className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:underline">Open board<ArrowRight className="h-3.5 w-3.5" /></Link>} />
          <ul className="space-y-4 px-5 pb-5 pt-3">
            {pipeline.map((p, i) => (
              <li key={p.stage}>
                <div className="mb-1.5 flex items-baseline justify-between text-sm">
                  <span className="font-semibold text-ink">{p.stage}</span>
                  <span className="text-xs text-ink-mute"><b className="text-ink">{p.count}</b> deals · {money(p.value, true)}</span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-100"><div className={cx('h-2.5 rounded-full transition-all', STAGE_BAR[i])} style={{ width: `${(p.count / maxCount) * 100}%` }} /></div>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card>
          <CardHeader title="Recent customers" action={<Link to="/customers" className="text-xs font-bold text-brand-600 hover:underline">View all</Link>} />
          <ul className="divide-y divide-slate-100 px-5 pb-3">
            {recentCustomers.map((c) => (
              <li key={c.id}>
                <Link to={`/customers/${c.id}`} className="flex items-center gap-3 py-3">
                  <Avatar name={c.name} />
                  <span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold">{c.name}</span><span className="block truncate text-xs text-ink-mute">{c.company}</span></span>
                  <Badge>{c.status}</Badge>
                </Link>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <CardHeader title="Recent activities" action={<Link to="/activities" className="text-xs font-bold text-brand-600 hover:underline">View all</Link>} />
          <ul className="divide-y divide-slate-100 px-5 pb-3">
            {recentActivities.map((a) => {
              const { icon: Icon, tone } = ACTIVITY_ICONS[a.type] || ACTIVITY_ICONS.note
              return (
                <li key={a.id} className="flex items-start gap-3 py-3">
                  <span className={cx('grid h-8 w-8 shrink-0 place-items-center rounded-lg', tone)}><Icon className="h-4 w-4" /></span>
                  <span className="min-w-0"><span className="block text-sm font-semibold leading-snug">{a.text}</span><span className="text-xs text-ink-mute">{a.userName} · {ago(a.created)}</span></span>
                </li>
              )
            })}
          </ul>
        </Card>

        <Card>
          <CardHeader title="Upcoming tasks" action={<Link to="/tasks" className="text-xs font-bold text-brand-600 hover:underline">View all</Link>} />
          {upcomingTasks.length === 0 ? <EmptyState title="You're all caught up" text="No open tasks right now." /> : (
            <ul className="divide-y divide-slate-100 px-5 pb-3">
              {upcomingTasks.map((t) => (
                <li key={t.id} className="flex items-center gap-3 py-3">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold">{t.title}</span>
                    <span className={cx('inline-flex items-center gap-1 text-xs', isOverdue(t) ? 'font-bold text-red-600' : 'text-ink-mute')}><CalendarClock className="h-3.5 w-3.5" />{isOverdue(t) ? 'Overdue · ' : ''}{fdate(t.due)}</span>
                  </span>
                  <Button size="sm" variant="secondary" onClick={() => complete(t)} aria-label={`Complete ${t.title}`}>Done</Button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  )
}
