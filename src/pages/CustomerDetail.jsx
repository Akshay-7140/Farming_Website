import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Mail, Phone, Pencil, Trash2, Send } from 'lucide-react'
import { Avatar, Badge, Button, Card, CardHeader, ConfirmDialog, EmptyState, ErrorState, Skeleton } from '../components/ui'
import FormModal from '../components/FormModal'
import { api } from '../services/api'
import { useAsync } from '../hooks/useAsync'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useLookups } from '../hooks/useLookups'
import { ago, fdate, isOverdue, money } from '../lib/format'
import { CUSTOMER_STATUSES } from './Customers'

const fields = [
  { name: 'name', label: 'Full name', required: true },
  { name: 'company', label: 'Company', required: true },
  { name: 'email', label: 'Email', type: 'email', required: true },
  { name: 'phone', label: 'Phone', type: 'tel', required: true },
  { name: 'status', label: 'Status', type: 'select', options: CUSTOMER_STATUSES, required: true },
  { name: 'rep', label: 'Assigned sales representative', type: 'select', options: 'users', required: true },
]

export default function CustomerDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, can } = useAuth()
  const toast = useToast()
  const { userName } = useLookups()
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [note, setNote] = useState('')

  const { data, loading, error, reload } = useAsync(async () => {
    const [customer, deals, tasks, contacts, notes] = await Promise.all([
      api.customers.get(id),
      api.deals.list({ customer: id, pageSize: 0 }),
      api.tasks.list({ customer: id, pageSize: 0, ordering: 'due' }),
      api.contacts.list({ customer: id, pageSize: 0 }),
      api.notes.list({ customer: id, pageSize: 0 }),
    ])
    return { customer, deals: deals.results, tasks: tasks.results, contacts: contacts.results, notes: notes.results }
  }, [id])

  if (error) return <ErrorState message={error} onRetry={reload} />
  if (loading && !data) return <div className="space-y-4"><Skeleton className="h-40" /><Skeleton className="h-64" /></div>
  const { customer: c, deals, tasks, contacts, notes } = data

  const addNote = async (e) => {
    e.preventDefault()
    if (!note.trim()) return
    await api.notes.create({ customer: id, text: note.trim(), user: user.id })
    setNote('')
    toast.success('Note added.')
    reload()
  }

  const remove = async () => {
    try {
      await api.customers.remove(id)
      toast.success('Customer deleted.')
      navigate('/customers', { replace: true })
    } catch (e) { toast.error(e.message) }
  }

  return (
    <>
      <Link to="/customers" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-brand-600"><ArrowLeft className="h-4 w-4" />All customers</Link>
      <Card className="p-6">
        <div className="flex flex-wrap items-start gap-5">
          <Avatar name={c.name} size="lg" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-extrabold tracking-tight">{c.name}</h1>
              <Badge>{c.status}</Badge>
            </div>
            <p className="mt-0.5 text-sm text-ink-soft">{c.company}</p>
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1.5 text-sm text-ink-soft">
              <a href={`mailto:${c.email}`} className="inline-flex items-center gap-2 hover:text-brand-600"><Mail className="h-4 w-4" />{c.email}</a>
              <a href={`tel:${c.phone}`} className="inline-flex items-center gap-2 hover:text-brand-600"><Phone className="h-4 w-4" />{c.phone}</a>
            </div>
            <p className="mt-3 text-xs text-ink-mute">Sales rep {userName(c.rep)} · Registered {fdate(c.created)}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" icon={Pencil} onClick={() => setEditing(true)}>Edit</Button>
            {can('delete') && <Button variant="secondary" icon={Trash2} onClick={() => setDeleting(true)} className="text-red-600 hover:bg-red-50">Delete</Button>}
          </div>
        </div>
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Deals" subtitle={`${deals.length} total`} />
          {deals.length === 0 ? <EmptyState title="No deals yet" text="Deals created for this customer will appear here." /> : (
            <ul className="divide-y divide-slate-100 px-5 pb-3">
              {deals.map((d) => (
                <li key={d.id} className="flex items-center justify-between gap-3 py-3">
                  <div><p className="text-sm font-bold">{d.title}</p><p className="text-xs text-ink-mute">Closes {fdate(d.closeDate)}</p></div>
                  <div className="text-right"><p className="text-sm font-bold">{money(d.amount)}</p><Badge>{d.stage}</Badge></div>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <CardHeader title="Contacts" subtitle={`${contacts.length} people`} />
          {contacts.length === 0 ? <EmptyState title="No contacts yet" text="Add people from the Contacts page." /> : (
            <ul className="divide-y divide-slate-100 px-5 pb-3">
              {contacts.map((p) => (
                <li key={p.id} className="flex items-center gap-3 py-3">
                  <Avatar name={p.name} size="sm" />
                  <div className="min-w-0"><p className="text-sm font-bold">{p.name} <span className="font-medium text-ink-mute">· {p.title || 'Contact'}</span></p><p className="truncate text-xs text-ink-mute">{p.email}</p></div>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <CardHeader title="Tasks" subtitle={`${tasks.filter((t) => !t.done).length} open`} />
          {tasks.length === 0 ? <EmptyState title="No tasks" text="Tasks linked to this customer show up here." /> : (
            <ul className="divide-y divide-slate-100 px-5 pb-3">
              {tasks.map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-3 py-3">
                  <p className={`text-sm font-semibold ${t.done ? 'text-ink-mute line-through' : ''}`}>{t.title}</p>
                  {t.done ? <Badge>Completed</Badge> : isOverdue(t) ? <Badge>Overdue</Badge> : <span className="text-xs text-ink-mute">Due {fdate(t.due)}</span>}
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <CardHeader title="Notes" />
          <form onSubmit={addNote} className="flex gap-2 px-5">
            <input className="field" placeholder="Write a note about this customer" value={note} onChange={(e) => setNote(e.target.value)} aria-label="New note" />
            <Button type="submit" icon={Send} disabled={!note.trim()}>Add</Button>
          </form>
          {notes.length === 0 ? <EmptyState title="No notes yet" text="Notes you add are visible to your whole team." /> : (
            <ul className="divide-y divide-slate-100 px-5 pb-3 pt-2">
              {[...notes].reverse().map((n) => (
                <li key={n.id} className="py-3"><p className="text-sm">{n.text}</p><p className="mt-1 text-xs text-ink-mute">{userName(n.user)} · {ago(n.created)}</p></li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <FormModal
        open={editing}
        title="Edit customer"
        submitLabel="Save changes"
        fields={fields}
        initial={c}
        onSubmit={async (v) => { await api.customers.update(id, v); toast.success('Customer updated.'); setEditing(false); reload() }}
        onClose={() => setEditing(false)}
      />
      <ConfirmDialog open={deleting} title="Delete customer?" message={`${c.name} and their record will be permanently removed.`} onConfirm={remove} onClose={() => setDeleting(false)} />
    </>
  )
}
