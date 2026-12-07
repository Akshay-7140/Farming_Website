import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Plus, Pencil, Trash2, CalendarClock } from 'lucide-react'
import { Badge, Button, Card, ConfirmDialog, EmptyState, ErrorState, IconButton, PageHeader, Skeleton } from '../components/ui'
import FormModal from '../components/FormModal'
import { api } from '../services/api'
import { useAsync } from '../hooks/useAsync'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useLookups } from '../hooks/useLookups'
import { cx, fdate, isOverdue, todayISO } from '../lib/format'

const fields = [
  { name: 'title', label: 'Task title', required: true, span: 2 },
  { name: 'description', label: 'Description', type: 'textarea' },
  { name: 'assigned', label: 'Assigned to', type: 'select', options: 'users', required: true },
  { name: 'customer', label: 'Related customer', type: 'select', options: 'customers', required: true },
  { name: 'priority', label: 'Priority', type: 'select', options: ['High', 'Medium', 'Low'], required: true },
  { name: 'due', label: 'Due date', type: 'date', required: true },
  { name: 'done', label: 'Mark as completed', type: 'checkbox' },
]

const TABS = [
  ['all', 'All'],
  ['upcoming', 'Upcoming'],
  ['overdue', 'Overdue'],
  ['completed', 'Completed'],
]

export default function Tasks() {
  const { can } = useAuth()
  const toast = useToast()
  const { userName, customerName } = useLookups()
  const [tab, setTab] = useState('all')
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)

  const { data, loading, error, reload, reloadWithSpinner } = useAsync(() => api.tasks.list({ pageSize: 0, ordering: 'due' }), [])
  const all = data?.results || []
  const today = todayISO()
  const counts = {
    all: all.length,
    upcoming: all.filter((t) => !t.done && t.due >= today).length,
    overdue: all.filter(isOverdue).length,
    completed: all.filter((t) => t.done).length,
  }
  const rows = all.filter((t) => ({
    all: true,
    upcoming: !t.done && t.due >= today,
    overdue: isOverdue(t),
    completed: t.done,
  }[tab]))

  const toggle = async (t) => {
    try {
      await api.tasks.update(t.id, { done: !t.done })
      toast.success(t.done ? 'Task reopened.' : 'Task completed.')
      reload()
    } catch (e) { toast.error(e.message) }
  }
  const save = async (values) => {
    if (editing === 'new') { await api.tasks.create(values); toast.success('Task added.') }
    else { await api.tasks.update(editing.id, values); toast.success('Task updated.') }
    setEditing(null)
    reload()
  }
  const confirmDelete = async () => {
    try { await api.tasks.remove(deleting.id); toast.success('Task deleted.'); setDeleting(null); reload() } catch (e) { toast.error(e.message) }
  }

  return (
    <>
      <PageHeader title="Tasks" subtitle="What needs doing, and by when." actions={<Button icon={Plus} onClick={() => setEditing('new')}>Add task</Button>} />
      <Card>
        <div className="flex flex-wrap gap-1.5 border-b border-slate-100 p-3" role="tablist">
          {TABS.map(([key, label]) => (
            <button key={key} role="tab" aria-selected={tab === key} onClick={() => setTab(key)} className={cx('rounded-xl px-3.5 py-2 text-sm font-semibold transition', tab === key ? 'bg-brand-50 text-brand-700' : 'text-ink-soft hover:bg-slate-100')}>
              {label} <span className={cx('ml-1 text-xs', key === 'overdue' && counts.overdue ? 'text-red-600' : 'text-ink-mute')}>{counts[key]}</span>
            </button>
          ))}
        </div>
        {error ? <ErrorState message={error} onRetry={reloadWithSpinner} /> : loading && !data ? (
          <div className="space-y-3 p-5">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-16" />)}</div>
        ) : rows.length === 0 ? (
          <EmptyState title={tab === 'all' ? 'No tasks yet' : `No ${tab} tasks`} text={tab === 'overdue' ? 'Nothing is past its due date.' : 'Tasks you add will show up here.'} action={tab === 'all' && <Button icon={Plus} onClick={() => setEditing('new')}>Add task</Button>} />
        ) : (
          <ul className="divide-y divide-slate-100">
            {rows.map((t) => {
              const overdue = isOverdue(t)
              return (
                <li key={t.id} className={cx('group flex items-start gap-4 px-5 py-4 transition hover:bg-brand-50/30', overdue && 'bg-red-50/40')}>
                  <button
                    onClick={() => toggle(t)}
                    role="checkbox"
                    aria-checked={t.done}
                    aria-label={t.done ? `Reopen ${t.title}` : `Complete ${t.title}`}
                    className={cx('mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg border-2 transition', t.done ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-300 hover:border-brand-500')}
                  >
                    {t.done && <Check className="h-4 w-4" strokeWidth={3} />}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className={cx('text-sm font-bold', t.done ? 'text-ink-mute line-through' : 'text-ink')}>{t.title}</p>
                      <Badge>{t.priority}</Badge>
                      {overdue && <Badge>Overdue</Badge>}
                    </div>
                    {t.description && <p className="mt-1 text-sm text-ink-soft">{t.description}</p>}
                    <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-mute">
                      <span className={cx('inline-flex items-center gap-1.5', overdue && 'font-bold text-red-600')}><CalendarClock className="h-3.5 w-3.5" />{overdue ? 'Was due' : 'Due'} {fdate(t.due)}</span>
                      <Link to={`/customers/${t.customer}`} className="font-semibold text-brand-600 hover:underline">{customerName(t.customer)}</Link>
                      <span>Assigned to {userName(t.assigned)}</span>
                    </p>
                  </div>
                  <div className="flex">
                    <IconButton icon={Pencil} label={`Edit ${t.title}`} onClick={() => setEditing(t)} />
                    {can('delete') && <IconButton icon={Trash2} tone="danger" label={`Delete ${t.title}`} onClick={() => setDeleting(t)} />}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </Card>
      <FormModal open={Boolean(editing)} title={editing === 'new' ? 'Add task' : 'Edit task'} submitLabel={editing === 'new' ? 'Add task' : 'Save changes'} fields={fields} initial={editing && editing !== 'new' ? editing : { priority: 'Medium' }} onSubmit={save} onClose={() => setEditing(null)} />
      <ConfirmDialog open={Boolean(deleting)} title="Delete task?" message={`"${deleting?.title}" will be permanently removed.`} onConfirm={confirmDelete} onClose={() => setDeleting(null)} />
    </>
  )
}
