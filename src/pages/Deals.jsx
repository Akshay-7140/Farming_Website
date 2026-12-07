import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, Plus, Pencil, Trash2 } from 'lucide-react'
import { Avatar, Button, Card, ConfirmDialog, ErrorState, IconButton, PageHeader, Skeleton } from '../components/ui'
import FormModal from '../components/FormModal'
import { api } from '../services/api'
import { useAsync } from '../hooks/useAsync'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useLookups } from '../hooks/useLookups'
import { cx, fshort, money } from '../lib/format'

export const STAGES = ['Prospecting', 'Qualification', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost']
const STAGE_DOT = {
  Prospecting: 'bg-sky-500', Qualification: 'bg-violet-500', Proposal: 'bg-brand-500',
  Negotiation: 'bg-amber-500', 'Closed Won': 'bg-emerald-500', 'Closed Lost': 'bg-red-500',
}

const fields = [
  { name: 'title', label: 'Deal title', required: true, span: 2, placeholder: 'Northwind annual plan' },
  { name: 'customer', label: 'Customer', type: 'select', options: 'customers', required: true },
  { name: 'owner', label: 'Assigned salesperson', type: 'select', options: 'users', required: true },
  { name: 'amount', label: 'Deal amount (₹)', type: 'number', required: true },
  { name: 'closeDate', label: 'Expected closing date', type: 'date', required: true },
  { name: 'stage', label: 'Stage', type: 'select', options: STAGES, required: true, span: 2 },
]

export default function Deals() {
  const { can } = useAuth()
  const toast = useToast()
  const { userName, customerName } = useLookups()
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [dragId, setDragId] = useState(null)
  const [overStage, setOverStage] = useState(null)
  const [optimistic, setOptimistic] = useState({}) // id -> stage while a move is saving

  const { data, loading, error, reload, reloadWithSpinner } = useAsync(() => api.deals.list({ pageSize: 0, ordering: 'closeDate' }), [])
  const deals = (data?.results || []).map((d) => (optimistic[d.id] ? { ...d, stage: optimistic[d.id] } : d))

  const move = async (id, stage) => {
    const deal = deals.find((d) => d.id === id)
    if (!deal || deal.stage === stage) return
    setOptimistic((o) => ({ ...o, [id]: stage }))
    try {
      await api.deals.update(id, { stage })
      toast.success(`Moved to ${stage}.`)
      await reload()
    } catch (e) {
      toast.error(e.message)
    } finally {
      setOptimistic(({ [id]: _drop, ...rest }) => rest)
    }
  }

  const save = async (values) => {
    if (editing === 'new') { await api.deals.create(values); toast.success('Deal added.') }
    else { await api.deals.update(editing.id, values); toast.success('Deal updated.') }
    setEditing(null)
    reload()
  }

  const confirmDelete = async () => {
    try { await api.deals.remove(deleting.id); toast.success('Deal deleted.'); setDeleting(null); reload() } catch (e) { toast.error(e.message) }
  }

  return (
    <>
      <PageHeader
        title="Deals"
        subtitle="Drag a card to another stage to update it."
        actions={<Button icon={Plus} onClick={() => setEditing('new')}>Add deal</Button>}
      />
      {error ? <Card><ErrorState message={error} onRetry={reloadWithSpinner} /></Card> : (
        <div className="-mx-4 overflow-x-auto px-4 pb-4 scroll-thin sm:-mx-8 sm:px-8">
          <div className="grid min-w-[1400px] grid-cols-6 gap-4">
            {STAGES.map((stage) => {
              const col = deals.filter((d) => d.stage === stage)
              const total = col.reduce((s, d) => s + d.amount, 0)
              return (
                <section
                  key={stage}
                  aria-label={`${stage} stage`}
                  onDragOver={(e) => { e.preventDefault(); setOverStage(stage) }}
                  onDragLeave={() => setOverStage((s) => (s === stage ? null : s))}
                  onDrop={(e) => { e.preventDefault(); setOverStage(null); if (dragId) move(dragId, stage); setDragId(null) }}
                  className={cx('rounded-2xl bg-slate-100/70 p-3 transition', overStage === stage && 'bg-brand-50 ring-2 ring-brand-300')}
                >
                  <header className="mb-3 px-1.5">
                    <div className="flex items-center gap-2">
                      <span className={cx('h-2.5 w-2.5 rounded-full', STAGE_DOT[stage])} />
                      <h2 className="text-sm font-bold text-ink">{stage}</h2>
                      <span className="ml-auto rounded-full bg-white px-2 py-0.5 text-xs font-bold text-ink-soft">{col.length}</span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-ink-mute">{money(total, true)}</p>
                  </header>
                  <div className="space-y-3">
                    {loading && !data && [0, 1].map((i) => <Skeleton key={i} className="h-28" />)}
                    {col.map((d) => (
                      <article
                        key={d.id}
                        draggable
                        onDragStart={() => setDragId(d.id)}
                        onDragEnd={() => { setDragId(null); setOverStage(null) }}
                        className={cx('group relative cursor-grab rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-card transition active:cursor-grabbing', dragId === d.id && 'opacity-40')}
                      >
                        <div className="absolute right-1.5 top-1.5 flex rounded-lg bg-white/95 opacity-0 shadow-sm ring-1 ring-slate-200 transition group-focus-within:opacity-100 group-hover:opacity-100">
                          <IconButton icon={Pencil} label={`Edit ${d.title}`} onClick={() => setEditing(d)} />
                          {can('delete') && <IconButton icon={Trash2} tone="danger" label={`Delete ${d.title}`} onClick={() => setDeleting(d)} />}
                        </div>
                        <h3 className="text-sm font-bold leading-snug text-ink">{d.title}</h3>
                        <Link to={`/customers/${d.customer}`} className="mt-0.5 block text-xs font-semibold text-brand-600 hover:underline">{customerName(d.customer)}</Link>
                        <p className="mt-3 text-lg font-extrabold tracking-tight text-ink">{money(d.amount)}</p>
                        <div className="mt-3 flex items-center justify-between gap-2 text-xs text-ink-mute">
                          <span className="inline-flex items-center gap-1.5 whitespace-nowrap" title={`Expected close ${d.closeDate}`}><CalendarDays className="h-3.5 w-3.5" />{fshort(d.closeDate)}</span>
                          <span className="inline-flex items-center gap-1.5 whitespace-nowrap" title={userName(d.owner)}><Avatar name={userName(d.owner)} size="sm" />{userName(d.owner).split(' ')[0]}</span>
                        </div>
                        <label className="sr-only" htmlFor={`stage-${d.id}`}>Move {d.title} to stage</label>
                        <select id={`stage-${d.id}`} value={d.stage} onChange={(e) => move(d.id, e.target.value)} className="mt-3 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-ink-soft lg:hidden">
                          {STAGES.map((s) => <option key={s}>{s}</option>)}
                        </select>
                      </article>
                    ))}
                    {!loading && col.length === 0 && <p className="rounded-xl border border-dashed border-slate-300 px-3 py-6 text-center text-xs font-medium text-ink-mute">Drop a deal here</p>}
                  </div>
                </section>
              )
            })}
          </div>
        </div>
      )}
      <FormModal open={Boolean(editing)} title={editing === 'new' ? 'Add deal' : 'Edit deal'} submitLabel={editing === 'new' ? 'Add deal' : 'Save changes'} fields={fields} initial={editing && editing !== 'new' ? editing : { stage: 'Prospecting' }} onSubmit={save} onClose={() => setEditing(null)} />
      <ConfirmDialog open={Boolean(deleting)} title="Delete deal?" message={`"${deleting?.title}" will be permanently removed.`} onConfirm={confirmDelete} onClose={() => setDeleting(null)} />
    </>
  )
}
