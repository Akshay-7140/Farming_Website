import { useEffect, useState } from 'react'
import { Modal, Button, Field } from './ui'
import { cx } from '../lib/format'
import { useLookups } from '../hooks/useLookups'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^\+?[\d\s()-]{7,18}$/

function validate(fields, values) {
  const errors = {}
  fields.forEach((f) => {
    const v = values[f.name]
    const empty = v === '' || v == null
    if (f.required && empty && f.type !== 'checkbox') errors[f.name] = `${f.label} is required.`
    else if (!empty) {
      if (f.type === 'email' && !EMAIL_RE.test(v)) errors[f.name] = 'Enter a valid email address, like name@company.com.'
      if (f.type === 'tel' && !PHONE_RE.test(v)) errors[f.name] = 'Enter a valid phone number, like +91 98765 43210.'
      if (f.type === 'number' && (Number.isNaN(Number(v)) || Number(v) < 0)) errors[f.name] = `${f.label} must be 0 or more.`
      if (f.minLength && String(v).length < f.minLength) errors[f.name] = `${f.label} must be at least ${f.minLength} characters.`
    }
  })
  return errors
}

/**
 * Config-driven form in a modal.
 * fields: [{ name, label, type, required, options, placeholder, span }]
 * options: array of strings | {value,label} | 'users' | 'customers'
 */
export default function FormModal({ open, title, fields, initial, submitLabel = 'Save', onSubmit, onClose }) {
  const lookups = useLookups()
  const [values, setValues] = useState({})
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    if (!open) return
    const base = {}
    fields.forEach((f) => { base[f.name] = f.type === 'checkbox' ? false : f.options?.[0] && f.defaultFirst ? f.options[0] : '' })
    setValues({ ...base, ...(initial || {}) })
    setErrors({})
    setFormError('')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initial])

  const optionsFor = (f) => {
    if (f.options === 'users') return lookups.users.map((u) => ({ value: u.id, label: u.name }))
    if (f.options === 'customers') return lookups.customers.map((c) => ({ value: c.id, label: `${c.company} (${c.name})` }))
    return (f.options || []).map((o) => (typeof o === 'string' ? { value: o, label: o } : o))
  }

  const set = (name, v) => {
    setValues((s) => ({ ...s, [name]: v }))
    if (errors[name]) setErrors((e) => ({ ...e, [name]: undefined }))
  }

  const submit = async (e) => {
    e.preventDefault()
    const found = validate(fields, values)
    setErrors(found)
    if (Object.keys(found).length) return
    setSaving(true)
    setFormError('')
    try {
      const payload = { ...values }
      fields.forEach((f) => { if (f.type === 'number' && payload[f.name] !== '') payload[f.name] = Number(payload[f.name]) })
      await onSubmit(payload)
    } catch (err) {
      if (err.fields) setErrors(err.fields)
      setFormError(err.fields ? 'Fix the highlighted fields and save again.' : err.message || 'Could not save. Try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={title}>
      <form onSubmit={submit} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {fields.map((f) => {
          const id = `f-${f.name}`
          const common = { id, name: f.name, 'aria-invalid': Boolean(errors[f.name]), className: cx('field', errors[f.name] && 'field-error') }
          return (
            <div key={f.name} className={f.span === 2 || f.type === 'textarea' ? 'sm:col-span-2' : ''}>
              {f.type === 'checkbox' ? (
                <label className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <input type="checkbox" checked={Boolean(values[f.name])} onChange={(e) => set(f.name, e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-brand-600" />
                  {f.label}
                </label>
              ) : (
                <Field label={f.required ? `${f.label} *` : f.label} htmlFor={id} error={errors[f.name]} hint={f.hint}>
                  {f.type === 'select' ? (
                    <select {...common} value={values[f.name] ?? ''} onChange={(e) => set(f.name, e.target.value)}>
                      <option value="">Select…</option>
                      {optionsFor(f).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  ) : f.type === 'textarea' ? (
                    <textarea {...common} rows={3} value={values[f.name] ?? ''} placeholder={f.placeholder} onChange={(e) => set(f.name, e.target.value)} />
                  ) : (
                    <input {...common} type={f.type || 'text'} min={f.type === 'number' ? 0 : undefined} value={values[f.name] ?? ''} placeholder={f.placeholder} onChange={(e) => set(f.name, e.target.value)} />
                  )}
                </Field>
              )}
            </div>
          )
        })}
        {formError && <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700 sm:col-span-2" role="alert">{formError}</p>}
        <div className="mt-2 flex justify-end gap-2 sm:col-span-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={saving}>{submitLabel}</Button>
        </div>
      </form>
    </Modal>
  )
}
