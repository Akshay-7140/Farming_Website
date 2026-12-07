import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, Pencil, Trash2, ArrowUp, ArrowDown, ChevronsUpDown } from 'lucide-react'
import { Button, Card, EmptyState, ErrorState, IconButton, PageHeader, Pagination, ConfirmDialog, Skeleton } from './ui'
import FormModal from './FormModal'
import { useAsync, useDebounced } from '../hooks/useAsync'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { cx } from '../lib/format'

/**
 * One table page with search, filters, sorting, pagination and create/edit/delete.
 * Customers, Leads and Contacts all render through this, so they behave identically.
 */
export default function CrudPage({
  title, subtitle, noun, resource, columns, fields, filters = [],
  defaultOrdering = '-created', searchPlaceholder = 'Search…', pageSize = 8, toForm = (r) => r,
}) {
  const { can } = useAuth()
  const toast = useToast()
  const [search, setSearch] = useState('')
  const [filterValues, setFilterValues] = useState({})
  const [ordering, setOrdering] = useState(defaultOrdering)
  const [page, setPage] = useState(1)
  const [editing, setEditing] = useState(null) // null | 'new' | record
  const [deleting, setDeleting] = useState(null)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const debounced = useDebounced(search)

  const { data, loading, error, reload, reloadWithSpinner } = useAsync(
    () => resource.list({ search: debounced, ordering, page, pageSize, ...filterValues }),
    [debounced, ordering, page, JSON.stringify(filterValues)],
  )

  const rows = data?.results || []
  const toggleSort = (key) => {
    setOrdering((o) => (o === key ? `-${key}` : o === `-${key}` ? key : key))
    setPage(1)
  }

  const save = async (values) => {
    if (editing === 'new') {
      await resource.create(values)
      toast.success(`${noun} added.`)
    } else {
      await resource.update(editing.id, values)
      toast.success(`${noun} updated.`)
    }
    setEditing(null)
    reload()
  }

  const confirmDelete = async () => {
    setDeleteBusy(true)
    try {
      await resource.remove(deleting.id)
      toast.success(`${noun} deleted.`)
      setDeleting(null)
      if (rows.length === 1 && page > 1) setPage(page - 1)
      else reload()
    } catch (e) {
      toast.error(e.message)
    } finally {
      setDeleteBusy(false)
    }
  }

  const filtersActive = search || Object.values(filterValues).some(Boolean)

  return (
    <>
      <PageHeader
        title={title}
        subtitle={subtitle}
        actions={<Button icon={Plus} onClick={() => setEditing('new')}>Add {noun.toLowerCase()}</Button>}
      />
      <Card>
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-4">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute" />
            <input
              className="field pl-10"
              placeholder={searchPlaceholder}
              aria-label={`Search ${title.toLowerCase()}`}
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            />
          </div>
          {filters.map((f) => (
            <select
              key={f.key}
              aria-label={`Filter by ${f.label}`}
              className="field w-auto min-w-[150px]"
              value={filterValues[f.key] || ''}
              onChange={(e) => { setFilterValues((s) => ({ ...s, [f.key]: e.target.value })); setPage(1) }}
            >
              <option value="">{f.label}: all</option>
              {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          ))}
          {filtersActive && (
            <Button variant="ghost" size="sm" onClick={() => { setSearch(''); setFilterValues({}); setPage(1) }}>Clear</Button>
          )}
        </div>

        {error ? (
          <ErrorState message={error} onRetry={reloadWithSpinner} />
        ) : (
          <div className="overflow-x-auto scroll-thin">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-semibold text-ink-mute">
                  {columns.map((c) => {
                    const active = ordering.replace('-', '') === c.key
                    const SortIcon = !active ? ChevronsUpDown : ordering.startsWith('-') ? ArrowDown : ArrowUp
                    return (
                      <th key={c.key} className="px-5 py-3 font-semibold">
                        {c.sortable === false ? c.label : (
                          <button onClick={() => toggleSort(c.key)} className={cx('inline-flex items-center gap-1 hover:text-ink', active && 'text-ink')}>
                            {c.label}<SortIcon className="h-3 w-3" />
                          </button>
                        )}
                      </th>
                    )
                  })}
                  <th className="px-5 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {loading && !data
                  ? Array.from({ length: 6 }, (_, i) => (
                      <tr key={i} className="border-b border-slate-50">
                        <td colSpan={columns.length + 1} className="px-5 py-3"><Skeleton className="h-9 w-full" /></td>
                      </tr>
                    ))
                  : rows.map((r) => (
                      <tr key={r.id} className={cx('border-b border-slate-50 transition hover:bg-brand-50/40', loading && 'opacity-60')}>
                        {columns.map((c) => (
                          <td key={c.key} className="px-5 py-3 align-middle text-ink-soft">
                            {c.render ? c.render(r, { Link }) : r[c.key] || '—'}
                          </td>
                        ))}
                        <td className="px-3 py-3 text-right">
                          <div className="flex justify-end">
                            <IconButton icon={Pencil} label={`Edit ${r.name || r.title}`} onClick={() => setEditing(r)} />
                            {can('delete') && <IconButton icon={Trash2} tone="danger" label={`Delete ${r.name || r.title}`} onClick={() => setDeleting(r)} />}
                          </div>
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
            {!loading && rows.length === 0 && (
              <EmptyState
                title={filtersActive ? `No ${title.toLowerCase()} match your search` : `No ${title.toLowerCase()} yet`}
                text={filtersActive ? 'Try a different keyword or clear the filters.' : `Add your first ${noun.toLowerCase()} to get started.`}
                action={!filtersActive && <Button icon={Plus} onClick={() => setEditing('new')}>Add {noun.toLowerCase()}</Button>}
              />
            )}
          </div>
        )}
        <Pagination page={page} pageSize={pageSize} count={data?.count || 0} onChange={setPage} />
      </Card>

      <FormModal
        open={Boolean(editing)}
        title={editing === 'new' ? `Add ${noun.toLowerCase()}` : `Edit ${noun.toLowerCase()}`}
        submitLabel={editing === 'new' ? `Add ${noun.toLowerCase()}` : 'Save changes'}
        fields={fields}
        initial={editing && editing !== 'new' ? toForm(editing) : undefined}
        onSubmit={save}
        onClose={() => setEditing(null)}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        title={`Delete ${noun.toLowerCase()}?`}
        message={`${deleting?.name || deleting?.title || 'This record'} will be permanently removed. This can't be undone.`}
        loading={deleteBusy}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </>
  )
}
