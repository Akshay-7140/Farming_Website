import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import AuthShell from '../components/AuthShell'
import { Button, Field } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { cx } from '../lib/format'

const DEMO = [
  ['Admin', 'admin@clientflow.io', 'Admin@123'],
  ['Manager', 'manager@clientflow.io', 'Manager@123'],
  ['Sales rep', 'rohan@clientflow.io', 'Sales@123'],
]

export default function Login() {
  const { login } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    const found = {}
    if (!form.email.trim()) found.email = 'Enter your email address.'
    if (!form.password) found.password = 'Enter your password.'
    setErrors(found)
    if (Object.keys(found).length) return
    setBusy(true)
    try {
      const u = await login(form.email.trim(), form.password)
      toast.success(`Welcome back, ${u.name.split(' ')[0]}.`)
      navigate(location.state?.from?.pathname || '/', { replace: true })
    } catch (err) {
      setErrors({ form: err.message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell
      title="Sign in"
      subtitle="Welcome back. Enter your details to open your workspace."
      footer={<>New to ClientFlow? <Link to="/register" className="font-semibold text-brand-600 hover:underline">Create an account</Link></>}
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        <Field label="Email" htmlFor="email" error={errors.email}>
          <input id="email" type="email" autoComplete="email" className={cx('field', errors.email && 'field-error')} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@company.com" />
        </Field>
        <Field label="Password" htmlFor="password" error={errors.password}>
          <div className="relative">
            <input id="password" type={show ? 'text' : 'password'} autoComplete="current-password" className={cx('field pr-11', errors.password && 'field-error')} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-mute hover:text-ink">
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </Field>
        <div className="text-right"><Link to="/forgot-password" className="text-sm font-semibold text-brand-600 hover:underline">Forgot password?</Link></div>
        {errors.form && <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700" role="alert">{errors.form}</p>}
        <Button type="submit" loading={busy} className="w-full">Sign in</Button>
      </form>

      <div className="mt-8 rounded-2xl border border-dashed border-slate-300 p-4">
        <p className="text-xs font-semibold text-ink-soft">Demo accounts (click to fill)</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {DEMO.map(([label, email, password]) => (
            <button key={label} type="button" onClick={() => setForm({ email, password })} className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-ink-soft transition hover:bg-brand-50 hover:text-brand-700">{label}</button>
          ))}
        </div>
      </div>
    </AuthShell>
  )
}
