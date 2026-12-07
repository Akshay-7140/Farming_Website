import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import AuthShell from '../components/AuthShell'
import { Button, Field } from '../components/ui'
import { api } from '../services/api'
import { useToast } from '../context/ToastContext'
import { passwordProblem } from './Register'
import { cx } from '../lib/format'

export default function ResetPassword() {
  const [params] = useSearchParams()
  const token = params.get('token')
  const navigate = useNavigate()
  const toast = useToast()
  const [form, setForm] = useState({ password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    const found = {}
    const pw = passwordProblem(form.password)
    if (pw) found.password = pw
    if (form.confirm !== form.password) found.confirm = 'Passwords do not match.'
    setErrors(found)
    if (Object.keys(found).length) return
    setBusy(true)
    try {
      await api.auth.resetPassword(token, form.password)
      toast.success('Password updated. Sign in with your new password.')
      navigate('/login', { replace: true })
    } catch (err) {
      setErrors({ form: err.message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Choose a new password" subtitle="Pick something you haven't used before." footer={<Link to="/login" className="font-semibold text-brand-600 hover:underline">Back to sign in</Link>}>
      {!token ? (
        <p className="rounded-xl bg-red-50 px-3.5 py-3 text-sm font-medium text-red-700">This reset link is missing its token. <Link to="/forgot-password" className="underline">Request a new link</Link>.</p>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-4">
          {['password', 'confirm'].map((k) => (
            <Field key={k} label={k === 'password' ? 'New password' : 'Confirm new password'} htmlFor={k} error={errors[k]}>
              <input id={k} type="password" autoComplete="new-password" className={cx('field', errors[k] && 'field-error')} value={form[k]} onChange={(e) => { setForm({ ...form, [k]: e.target.value }); setErrors({ ...errors, [k]: undefined }) }} />
            </Field>
          ))}
          {errors.form && <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700" role="alert">{errors.form} <Link to="/forgot-password" className="underline">Request a new link</Link></p>}
          <Button type="submit" loading={busy} className="w-full">Update password</Button>
        </form>
      )}
    </AuthShell>
  )
}
