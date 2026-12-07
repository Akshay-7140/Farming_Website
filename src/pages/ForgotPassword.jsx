import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MailCheck } from 'lucide-react'
import AuthShell from '../components/AuthShell'
import { Button, Field } from '../components/ui'
import { api } from '../services/api'
import { cx } from '../lib/format'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(null)

  const submit = async (e) => {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError('Enter a valid email address.'); return }
    setError('')
    setBusy(true)
    try { setSent(await api.auth.forgotPassword(email.trim())) } catch (err) { setError(err.message) } finally { setBusy(false) }
  }

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter your email and we'll send you a link to choose a new password."
      footer={<Link to="/login" className="font-semibold text-brand-600 hover:underline">Back to sign in</Link>}
    >
      {sent ? (
        <div className="rounded-2xl bg-brand-50 p-5 text-sm text-ink-soft">
          <MailCheck className="mb-2 h-6 w-6 text-brand-600" />
          <p className="font-bold text-ink">Check your inbox</p>
          <p className="mt-1">{sent.detail}</p>
          {sent.devToken && (
            <p className="mt-3 border-t border-brand-100 pt-3 text-xs">
              Demo mode has no email, so use this link: <Link className="font-semibold text-brand-600 underline" to={`/reset-password?token=${sent.devToken}`}>Open reset page</Link>
            </p>
          )}
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-4">
          <Field label="Email" htmlFor="email" error={error}>
            <input id="email" type="email" className={cx('field', error && 'field-error')} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" />
          </Field>
          <Button type="submit" loading={busy} className="w-full">Send reset link</Button>
        </form>
      )}
    </AuthShell>
  )
}
