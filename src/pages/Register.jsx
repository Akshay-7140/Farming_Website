import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthShell from '../components/AuthShell'
import { Button, Field } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { cx } from '../lib/format'

export const passwordProblem = (p) => {
  if (p.length < 8) return 'Use at least 8 characters.'
  if (!/[A-Za-z]/.test(p) || !/\d/.test(p)) return 'Include at least one letter and one number.'
  return ''
}

export default function Register() {
  const { register } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => { setForm({ ...form, [k]: e.target.value }); setErrors({ ...errors, [k]: undefined }) }

  const submit = async (e) => {
    e.preventDefault()
    const found = {}
    if (form.name.trim().length < 2) found.name = 'Enter your full name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) found.email = 'Enter a valid email address.'
    const pw = passwordProblem(form.password)
    if (pw) found.password = pw
    if (form.confirm !== form.password) found.confirm = 'Passwords do not match.'
    setErrors(found)
    if (Object.keys(found).length) return
    setBusy(true)
    try {
      await register({ name: form.name.trim(), email: form.email.trim(), password: form.password })
      toast.success('Account created. Welcome to ClientFlow.')
      navigate('/', { replace: true })
    } catch (err) {
      setErrors(err.fields || { form: err.message })
    } finally {
      setBusy(false)
    }
  }

  const input = (k, label, type = 'text', extra = {}) => (
    <Field label={label} htmlFor={k} error={errors[k]}>
      <input id={k} type={type} className={cx('field', errors[k] && 'field-error')} value={form[k]} onChange={set(k)} {...extra} />
    </Field>
  )

  return (
    <AuthShell
      title="Create your account"
      subtitle="New accounts start as Sales Representatives. An Admin can change your role later."
      footer={<>Already have an account? <Link to="/login" className="font-semibold text-brand-600 hover:underline">Sign in</Link></>}
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        {input('name', 'Full name', 'text', { autoComplete: 'name' })}
        {input('email', 'Work email', 'email', { autoComplete: 'email', placeholder: 'you@company.com' })}
        {input('password', 'Password', 'password', { autoComplete: 'new-password' })}
        {input('confirm', 'Confirm password', 'password', { autoComplete: 'new-password' })}
        {errors.form && <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700" role="alert">{errors.form}</p>}
        <Button type="submit" loading={busy} className="w-full">Create account</Button>
      </form>
    </AuthShell>
  )
}
