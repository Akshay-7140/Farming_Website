import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Phone, Mail, Users, StickyNote, Handshake, Plus, Trash2 } from 'lucide-react'
import { Button, Card, ConfirmDialog, EmptyState, ErrorState, IconButton, PageHeader, Pagination, Skeleton } from '../components/ui'
import FormModal from '../components/FormModal'
import { api } from '../services/api'
import { useAsync } from '../hooks/useAsync'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useLookups } from '../hooks/useLookups'
import { ago, cx } from '../lib/format'

export const ACTIVITY_ICONS = {
  call: { icon: Phone, tone: 'bg-emerald-50 text-emerald-600' },
  email: { icon: Mail, tone: 'bg-sky-50 text-sky-600' },
  meeting: { icon: Users, tone: 'bg-violet-50 text-violet-600' },
  note: { icon: StickyNote, tone: 'bg-amber-50 text-amber-600' },
  deal: { icon: Handshake, tone: 'bg-brand-50 text-brand-600' },
}
const TYPES = Object.keys(ACTIVITY_ICONS)
const TYPE_LABEL = { call: 'Call', email: 'Email', meeting: 'Meeting', note: 'Note', deal: 'Deal update' }

export default function Activities() {
  const { user, can } = useAuth()
  const toast = useToast()
  const { userName, customerName } = useLookups()
  const [type, setType] = useState('')
  const [page, setPage] = useState(1)
  const [adding, setAdding] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const pageSize = 10

  const { data, loading, error, reload, reloadWithSpinner } = useAsync(
    () => api.activities.list({ type, page, pageSize, ordering: '-created' }),
    [type, page],
  )
  const rows = data?.results || []
  const fields = [
    { name: 'type', label: 'Type', type: 'select', options: TYPES.map((t) => ({ value: t, label: TYPE_LABEL[t] })), required: true },
    { name: 'customer', label: 'Customer', type: 'select', options: 'customers', required: true },
    { name: 'text', label: 'What happened', type: 'textarea', required: true, placeholder: 'Called to confirm the renewal date' },
  ]

  return (
    <>
      <PageHeader title="Activities" subtitle="A running log of calls, emails, meetings and notes." actions={<Button icon={Plus} onClick={() => setAdding(true)}>Log activity</Button>} />
      <Card>
        <div className="flex flex-wrap gap-1.5 border-b border-slate-100 p-3">
          {[['', 'All'], ...TYPES.map((t) => [t, TYPE_LABEL[t]])].map(([key, label]) => (
            <button key={key} onClick={() => { setType(key); setPage(1) }} aria-pressed={type === key} className={cx('rounded-xl px-3.5 py-2 text-sm font-semibold transition', type === key ? 'bg-brand-50 text-brand-700' : 'text-ink-soft hover:bg-slate-100')}>{label}</button>
          ))}
        </div>
        {error ? <ErrorState message={error} onRetry={reloadWithSpinner} /> : loading && !data ? (
          <div className="space-y-3 p-5">{[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-14" />)}</div>
        ) : rows.length === 0 ? (
          <EmptyState title="No activities found" text="Log a call, email or meeting to start the timeline." action={<Button icon={Plus} onClick={() => setAdding(true)}>Log activity</Button>} />
        ) : (
          <ul className="divide-y divide-slate-100">
            {rows.map((a) => {
              const { icon: Icon, tone } = ACTIVITY_ICONS[a.type] || ACTIVITY_ICONS.note
              return (
                <li key={a.id} className="group flex items-start gap-4 px-5 py-4">
                  <span className={cx('grid h-10 w-10 shrink-0 place-items-center rounded-xl', tone)}><Icon className="h-[18px] w-[18px]" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-ink">{a.text}</p>
                    <p className="mt-1 text-xs text-ink-mute">
                      {userName(a.user)} · <Link to={`/customers/${a.customer}`} className="font-semibold text-brand-600 hover:underline">{customerName(a.customer)}</Link> · {ago(a.created)}
                    </p>
                  </div>
                  {(can('delete') || a.user === user.id) && <IconButton icon={Trash2} tone="danger" label="Delete activity" onClick={() => setDeleting(a)} />}
                </li>
              )
            })}
          </ul>
        )}
        <Pagination page={page} pageSize={pageSize} count={data?.count || 0} onChange={setPage} />
      </Card>
      <FormModal
        open={adding}
        title="Log activity"
        submitLabel="Log activity"
        fields={fields}
        initial={{ type: 'call' }}
        onSubmit={async (v) => { await api.activities.create({ ...v, user: user.id, created: new Date().toISOString() }); toast.success('Activity logged.'); setAdding(false); reload() }}
        onClose={() => setAdding(false)}
      />
      <ConfirmDialog open={Boolean(deleting)} title="Delete activity?" message="This entry will be removed from the timeline." onConfirm={async () => { try { await api.activities.remove(deleting.id); toast.success('Activity deleted.'); setDeleting(null); reload() } catch (e) { toast.error(e.message) } }} onClose={() => setDeleting(null)} />
    </>
  )
}
