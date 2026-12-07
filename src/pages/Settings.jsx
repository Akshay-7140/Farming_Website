import { useState } from 'react'
import { Avatar, Badge, Button, Card, CardHeader, Field, PageHeader } from '../components/ui'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { cx } from '../lib/format'
import { passwordProblem } from './Register'

export default function SettingsPage() {
  const { user, setUser } = useAuth()
  const toast = useToast()
  const [profile, setProfile] = useState({ name: user.name, email: user.email })
  const [pErr, setPErr] = useState({})
  const [pBusy, setPBusy] = useState(false)
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' })
  const [wErr, setWErr] = useState({})
  const [wBusy, setWBusy] = useState(false)

  const saveProfile = async (e) => {
    e.preventDefault()
    const found = {}
    if (profile.name.trim().length < 2) found.name = 'Enter your full name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) found.email = 'Enter a valid email address.'
    setPErr(found)
    if (Object.keys(found).length) return
    setPBusy(true)
    try {
      setUser(await api.team.update(user.id, { name: profile.name.trim(), email: profile.email.trim() }))
      toast.success('Profile updated.')
    } catch (err) { setPErr(err.fields || { form: err.message }) } finally { setPBusy(false) }
  }

  const savePassword = async (e) => {
    e.preventDefault()
    const found = {}
    if (!pw.current) found.current = 'Enter your current password.'
    const problem = passwordProblem(pw.next)
    if (problem) found.next = problem
    if (pw.confirm !== pw.next) found.confirm = 'Passwords do not match.'
    setWErr(found)
    if (Object.keys(found).length) return
    setWBusy(true)
    try {
      await api.auth.changePassword(user.id, pw.current, pw.next)
      setPw({ current: '', next: '', confirm: '' })
      toast.success('Password updated.')
    } catch (err) { setWErr(err.fields || { form: err.message }) } finally { setWBusy(false) }
  }

  const input = (state, setState, errs, setErrs, key, label, type = 'text') => (
    <Field label={label} htmlFor={`s-${key}`} error={errs[key]}>
      <input id={`s-${key}`} type={type} className={cx('field', errs[key] && 'field-error')} value={state[key]} onChange={(e) => { setState({ ...state, [key]: e.target.value }); setErrs({ ...errs, [key]: undefined }) }} />
    </Field>
  )

  return (
    <>
      <PageHeader title="Settings" subtitle="Your profile and sign-in details." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Profile" />
          <form onSubmit={saveProfile} noValidate className="space-y-4 p-5 pt-3">
            <div className="flex items-center gap-4">
              <Avatar name={profile.name || user.name} size="lg" />
              <div><p className="font-bold">{user.name}</p><div className="mt-1"><Badge>{user.role}</Badge></div></div>
            </div>
            {input(profile, setProfile, pErr, setPErr, 'name', 'Full name')}
            {input(profile, setProfile, pErr, setPErr, 'email', 'Email', 'email')}
            {pErr.form && <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700" role="alert">{pErr.form}</p>}
            <p className="text-xs text-ink-mute">Only an Admin can change your role.</p>
            <Button type="submit" loading={pBusy}>Save changes</Button>
          </form>
        </Card>
        <Card>
          <CardHeader title="Change password" />
          <form onSubmit={savePassword} noValidate className="space-y-4 p-5 pt-3">
            {input(pw, setPw, wErr, setWErr, 'current', 'Current password', 'password')}
            {input(pw, setPw, wErr, setWErr, 'next', 'New password', 'password')}
            {input(pw, setPw, wErr, setWErr, 'confirm', 'Confirm new password', 'password')}
            {wErr.form && <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700" role="alert">{wErr.form}</p>}
            <Button type="submit" loading={wBusy}>Update password</Button>
          </form>
        </Card>
      </div>
    </>
  )
}
