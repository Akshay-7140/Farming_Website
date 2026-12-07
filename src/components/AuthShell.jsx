import { Link } from 'react-router-dom'
import { TrendingUp } from 'lucide-react'
import { motion } from 'framer-motion'

const STAGES = [
  { label: 'Prospecting', n: 18, w: '100%' },
  { label: 'Qualification', n: 12, w: '78%' },
  { label: 'Proposal', n: 7, w: '58%' },
  { label: 'Negotiation', n: 4, w: '38%' },
  { label: 'Closed Won', n: 3, w: '24%' },
]

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-violet-600 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/15"><TrendingUp className="h-5 w-5" /></span>
          <span className="text-lg font-extrabold tracking-tight">ClientFlow</span>
        </div>
        <div>
          <h2 className="max-w-md text-4xl font-extrabold leading-[1.1] tracking-tight">Every customer, every deal, one clear pipeline.</h2>
          <p className="mt-4 max-w-md text-base text-white/75">Track leads from first call to signed contract, and always know what to do next.</p>
          <div className="mt-10 max-w-md space-y-2.5 rounded-2xl bg-white/10 p-5 ring-1 ring-white/20 backdrop-blur">
            <p className="text-xs font-semibold text-white/70">This month's pipeline</p>
            {STAGES.map((s, i) => (
              <div key={s.label}>
                <div className="mb-1 flex justify-between text-xs font-semibold"><span>{s.label}</span><span>{s.n} deals</span></div>
                <div className="h-2 rounded-full bg-white/15">
                  <motion.div className="h-2 rounded-full bg-white" initial={{ width: 0 }} animate={{ width: s.w }} transition={{ delay: 0.15 + i * 0.1, duration: 0.7, ease: 'easeOut' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <p className="text-xs text-white/60">© {new Date().getFullYear()} ClientFlow CRM</p>
      </aside>

      <main className="grid place-items-center bg-white px-6 py-12">
        <div className="w-full max-w-[400px]">
          <Link to="/login" className="mb-8 flex items-center gap-2.5 lg:hidden">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white"><TrendingUp className="h-5 w-5" /></span>
            <span className="text-lg font-extrabold tracking-tight">ClientFlow</span>
          </Link>
          <h1 className="text-[28px] font-extrabold tracking-tight text-ink">{title}</h1>
          <p className="mt-1.5 text-sm text-ink-soft">{subtitle}</p>
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-6 text-center text-sm text-ink-soft">{footer}</div>}
        </div>
      </main>
    </div>
  )
}
