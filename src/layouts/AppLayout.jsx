import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Users, Target, Contact, Handshake, CheckSquare, Activity, BarChart3,
  UsersRound, Settings, LogOut, PanelLeftClose, PanelLeftOpen, Menu, X, TrendingUp,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Avatar, Badge } from '../components/ui'
import { cx } from '../lib/format'

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/customers', label: 'Customers', icon: Users },
  { to: '/leads', label: 'Leads', icon: Target },
  { to: '/contacts', label: 'Contacts', icon: Contact },
  { to: '/deals', label: 'Deals', icon: Handshake },
  { to: '/tasks', label: 'Tasks', icon: CheckSquare },
  { to: '/activities', label: 'Activities', icon: Activity },
  { to: '/reports', label: 'Reports', icon: BarChart3, permission: 'reports' },
  { to: '/team', label: 'Team Members', icon: UsersRound, permission: 'team' },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export default function AppLayout() {
  const { user, logout, can } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('cf_sidebar') === '1')
  const [drawer, setDrawer] = useState(false)

  useEffect(() => { localStorage.setItem('cf_sidebar', collapsed ? '1' : '0') }, [collapsed])
  useEffect(() => { setDrawer(false) }, [location.pathname])

  const items = NAV.filter((n) => !n.permission || can(n.permission))
  const handleLogout = () => { logout(); navigate('/login') }

  const sidebar = (mini) => (
    <div className="flex h-full flex-col">
      <div className={cx('flex h-16 items-center gap-2.5 px-5', mini && 'justify-center px-0')}>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-600 text-white"><TrendingUp className="h-5 w-5" /></span>
        {!mini && <span className="text-lg font-extrabold tracking-tight text-ink">ClientFlow</span>}
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2 scroll-thin" aria-label="Main">
        {items.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            title={mini ? label : undefined}
            className={({ isActive }) => cx(
              'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition',
              mini && 'justify-center px-0',
              isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-soft hover:bg-slate-100 hover:text-ink',
            )}
          >
            <Icon className="h-[18px] w-[18px] shrink-0" />
            {!mini && label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-slate-100 p-3">
        <button
          onClick={handleLogout}
          title={mini ? 'Logout' : undefined}
          className={cx('flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-ink-soft transition hover:bg-red-50 hover:text-red-600', mini && 'justify-center px-0')}
        >
          <LogOut className="h-[18px] w-[18px] shrink-0" />
          {!mini && 'Logout'}
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen">
      <aside className={cx('fixed inset-y-0 left-0 z-30 hidden border-r border-slate-200/70 bg-white transition-[width] duration-200 lg:block', collapsed ? 'w-[76px]' : 'w-64')}>
        {sidebar(collapsed)}
      </aside>

      {drawer && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setDrawer(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-white shadow-pop">
            <button onClick={() => setDrawer(false)} aria-label="Close menu" className="absolute right-3 top-4 rounded-lg p-1.5 text-ink-mute hover:bg-slate-100"><X className="h-5 w-5" /></button>
            {sidebar(false)}
          </aside>
        </div>
      )}

      <div className={cx('transition-[padding] duration-200', collapsed ? 'lg:pl-[76px]' : 'lg:pl-64')}>
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200/70 bg-white/85 px-4 backdrop-blur sm:px-8">
          <button onClick={() => setDrawer(true)} aria-label="Open menu" className="rounded-lg p-2 text-ink-soft hover:bg-slate-100 lg:hidden"><Menu className="h-5 w-5" /></button>
          <button onClick={() => setCollapsed((c) => !c)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} className="hidden rounded-lg p-2 text-ink-soft hover:bg-slate-100 lg:block">
            {collapsed ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
          </button>
          <div className="ml-auto flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-bold leading-tight text-ink">{user.name}</p>
              <div className="mt-0.5"><Badge>{user.role}</Badge></div>
            </div>
            <NavLink to="/settings" aria-label="Your profile"><Avatar name={user.name} /></NavLink>
          </div>
        </header>
        <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-8 sm:py-8"><Outlet /></main>
      </div>
    </div>
  )
}
